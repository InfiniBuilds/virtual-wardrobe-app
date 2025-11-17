// server.js
// Cleaned-up server file for Virtual Wardrobe backend

require('dotenv').config(); // load env as early as possible

// 1. Imports
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const axios = require('axios');
const session = require('express-session');
const passport = require('./config/passport'); // keep as you had it
const { GoogleGenerativeAI } = require('@google/generative-ai'); // optional, may throw if not installed

// Models (require after dotenv so env-based model config can work)
const Clothing = require('./models/clothing');
const User = require('./models/User');

// 2. App config
const app = express();
const PORT = process.env.PORT || 5000;

// 3. Temporary in-memory storages (must be declared before routes use them)
let tempClothesStorage = [];
let tempIdCounter = 1;

let tempUsersStorage = [];
let tempUserIdCounter = 1;

// Make temp storage globally accessible for passport if needed
global.tempUsersStorage = tempUsersStorage;

// 4. Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use('/uploads', express.static('uploads'));

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // set true in prod with HTTPS
    maxAge: 24 * 60 * 60 * 1000
  },
  name: 'virtual-wardrobe.sid'
}));

// Passport middleware (keep the same usage as your original)
app.use(passport.initialize());
app.use(passport.session());

// 5. Multer (file uploads)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// 6. Initialize Gemini (best-effort)
let model = null;
let genAI = null;
try {
  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is not set in .env');
  } else {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const modelNames = ['gemini-1.5-flash', 'gemini-pro', 'gemini-1.0-pro'];
    for (const name of modelNames) {
      try {
        model = genAI.getGenerativeModel({ model: name });
        console.log(`✅ Gemini AI initialized with model: ${name}`);
        break;
      } catch (err) {
        console.log(`❌ Failed to init ${name}:`, err.message || err);
      }
    }
    if (!model) console.error('❌ Could not initialize any Gemini model');
  }
} catch (err) {
  console.error('Error initializing Gemini AI:', err && err.message ? err.message : err);
}

// 7. MongoDB connection (NO bufferMaxEntries)
const dbURI = process.env.MONGO_URI;
if (!dbURI) {
  console.warn('⚠️  MONGO_URI is not set in .env — DB features will be disabled and fallback storage used.');
} else {
  mongoose.connect(dbURI, {
    serverSelectionTimeoutMS: 5000 // short timeout for faster failure detection
    // NOTE: do not pass deprecated/unsupported options like bufferMaxEntries
  })
    .then(() => console.log('MongoDB connected successfully!'))
    .catch((err) => {
      console.log('MongoDB connection error:', err);
      console.log('Server will continue running, but database features will be limited');
    });
}

// ---------- ROUTES (same logic as your original) ----------

// Root
app.get('/', (req, res) => res.send('Hello from your Wardrobe API!'));

// Test Google OAuth config
app.get('/test-google-config', (req, res) => {
  res.json({
    clientId: process.env.GOOGLE_CLIENT_ID ? 'Set' : 'Missing',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'Set' : 'Missing',
    redirectUri: process.env.CALLBACK_URL || 'http://localhost:5000/auth/google/callback'
  });
});

// Test Gemini
app.get('/test-gemini', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.json({ status: 'error', message: 'GEMINI_API_KEY missing', hint: 'Add to .env' });
    }
    if (!model) {
      return res.json({ status: 'error', message: 'Gemini model not initialized', hint: 'Check API key' });
    }
    console.log('Testing Gemini API...');
    const result = await model.generateContent('Say hello in one word');
    const response = await result.response;
    const text = response.text();
    res.json({ status: 'success', message: 'Gemini OK', testResponse: text });
  } catch (err) {
    console.error('Gemini test error:', err && err.message ? err.message : err);
    res.json({ status: 'error', message: err && err.message ? err.message : 'Unknown error' });
  }
});

// AUTH: Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const bcrypt = require('bcryptjs');

    // If DB disconnected, use temp storage (fallback)
    if (mongoose.connection.readyState !== 1) {
      const existingUser = tempUsersStorage.find(u => u.email === email);
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email already registered. Please login.' });
      }
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const newUser = {
        _id: `temp_user_${tempUserIdCounter++}`,
        name, email, password: hashedPassword, provider: 'local', createdAt: new Date()
      };
      tempUsersStorage.push(newUser);
      global.tempUsersStorage = tempUsersStorage;
      req.login(newUser, (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Account created but login failed' });
        res.json({ success: true, user: { id: newUser._id, name: newUser.name, email: newUser.email, provider: newUser.provider } });
      });
      return;
    }

    // Use DB when available
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: 'Email already registered. Please login.' });

    const newUser = new User({ name, email, password, provider: 'local' });
    await newUser.save();
    req.login(newUser, (err) => {
      if (err) return res.status(500).json({ success: false, message: 'Account created but login failed' });
      res.json({ success: true, user: { id: newUser._id, name: newUser.name, email: newUser.email, provider: newUser.provider } });
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ success: false, message: 'Error creating account' });
  }
});

// AUTH: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const bcrypt = require('bcryptjs');

    if (mongoose.connection.readyState !== 1) {
      const user = tempUsersStorage.find(u => u.email === email && u.provider === 'local');
      if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      req.login(user, (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Login failed' });
        res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, provider: user.provider } });
      });
      return;
    }

    const user = await User.findOne({ email, provider: 'local' });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    const isMatch = await user.comparePassword ? await user.comparePassword(password) : await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    req.login(user, (err) => {
      if (err) return res.status(500).json({ success: false, message: 'Login failed' });
      res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, provider: user.provider } });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Error logging in' });
  }
});

// Auth status
app.get('/api/auth/user', (req, res) => {
  if (req.user) {
    res.json({
      isAuthenticated: true,
      user: {
        id: req.user._id || req.user.id,
        name: req.user.name,
        email: req.user.email,
        avatar: req.user.avatar,
        provider: req.user.provider
      }
    });
  } else res.json({ isAuthenticated: false });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.json({ message: 'Logged out successfully' });
  });
});

// Google OAuth endpoints (keeps your existing passport setup)
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: 'http://localhost:3000/login' }),
  (req, res) => {
    console.log('Google OAuth successful, user:', req.user);
    res.redirect('http://localhost:3000');
  }
);

// CREATE clothing
app.post('/api/clothes', upload.single('image'), async (req, res) => {
  try {
    const { name, category } = req.body;
    const imageUrl = req.file ? req.file.path : '';
    if (mongoose.connection.readyState !== 1) {
      const newItem = { _id: `temp_${tempIdCounter++}`, name, category, imageUrl, wearCount: 0, createdAt: new Date() };
      tempClothesStorage.push(newItem);
      return res.status(201).json(newItem);
    }
    const newItem = new Clothing({ name, category, imageUrl });
    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (err) {
    console.error('Error saving item:', err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// READ all clothes
app.get('/api/clothes', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(200).json(tempClothesStorage);
    const allClothes = await Clothing.find({});
    res.status(200).json(allClothes);
  } catch (err) {
    console.error(err);
    res.status(200).json(tempClothesStorage);
  }
});

// WEAR item
app.put('/api/clothes/:id/wear', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const item = tempClothesStorage.find(i => i._id === req.params.id);
      if (!item) return res.status(404).json({ error: 'Item not found' });
      item.wearCount += 1;
      return res.status(200).json(item);
    }
    const item = await Clothing.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.wearCount += 1;
    const updatedItem = await item.save();
    res.status(200).json(updatedItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// CLEAN item
app.put('/api/clothes/:id/clean', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const item = tempClothesStorage.find(i => i._id === req.params.id);
      if (!item) return res.status(404).json({ error: 'Item not found' });
      item.wearCount = 0;
      return res.status(200).json(item);
    }
    const item = await Clothing.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.wearCount = 0;
    const updatedItem = await item.save();
    res.status(200).json(updatedItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// Temporary test route to list models for Gemini (uses axios)
app.get('/api/test-ai', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) return res.status(400).json({ error: 'GEMINI_API_KEY not set' });
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;
    const response = await axios.get(url);
    res.json(response.data.models);
  } catch (err) {
    console.error('Failed to list models:', err.response ? err.response.data : err.message);
    res.status(500).json({ error: 'Failed to list models' });
  }
});

// AI outfit suggestion
app.post('/api/suggest-outfit', async (req, res) => {
  try {
    if (!model) {
      // fallback suggestion
      const clothes = req.body.clothes || [];
      const randomClothes = clothes.sort(() => 0.5 - Math.random()).slice(0, 3);
      return res.status(200).json({ suggestion: "AI not available. Fallback suggestion provided.", items: randomClothes });
    }
    const { weather, events, clothes } = req.body;
    const weatherInfo = weather ? `${weather.temperature}°C` : 'unknown';
    const eventsList = events && events.length ? events.map(e => e.summary).join(', ') : 'No special events';
    const clothesList = clothes ? clothes.map(c => c.name).join(', ') : '';
    const prompt = `You are a personal fashion stylist. Weather: ${weatherInfo}. Events: ${eventsList}. Clothes: ${clothesList}. Suggest one practical and stylish outfit. Keep it brief.`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const suggestedItems = (clothes || []).sort(() => 0.5 - Math.random()).slice(0, 3);
    return res.status(200).json({ suggestion: text, items: suggestedItems });
  } catch (aiError) {
    console.error('AI generation error:', aiError);
    const clothes = req.body.clothes || [];
    const fallback = (clothes || []).sort(() => 0.5 - Math.random()).slice(0, 3);
    return res.status(200).json({ suggestion: 'AI failed — fallback suggestion', items: fallback });
  }
});

// 8. Start server
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));

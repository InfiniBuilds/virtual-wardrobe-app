// 1. Import modules

const express = require('express');
const mongoose = require('mongoose'); 
const cors = require('cors'); // For allowing requests
require('dotenv').config(); 
const Clothing = require('./models/clothing');
const multer = require('multer');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai'); // For AI
const axios = require('axios');

// 2. Create app
const app = express();
const PORT = 5000;

// 3. Add Middleware
app.use(express.json()); // To read JSON
app.use(cors()); // To allow frontend requests
app.use('/uploads', express.static('uploads')); // To serve images

// 4. Multer Configuration (for file uploads)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});
const upload = multer({ storage: storage });

// 5. Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash"}); // <-- This is from your list!

// 6. Connect to MongoDB
const dbURI = process.env.MONGO_URI; 
mongoose.connect(dbURI)
  .then(() => console.log('MongoDB connected successfully!'))
  .catch((err) => console.log('MongoDB connection error:', err)); 

// 7. Create All API Routes
app.get('/', (req, res) => {
  res.send('Hello from your Wardrobe API!');
});

// "CREATE" CLOTHING ROUTE (POST)
app.post('/api/clothes', upload.single('image'), async (req, res) => {
  try {
    const { name, category } = req.body;
    const imageUrl = req.file.path;
    const newItem = new Clothing({
      name: name,
      category: category,
      imageUrl: imageUrl
    });
    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// "READ ALL" CLOTHING ROUTE (GET)
app.get('/api/clothes', async (req, res) => {
  try {
    const allClothes = await Clothing.find({});
    res.status(200).json(allClothes);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// "WEAR ITEM" ROUTE (PUT)
app.put('/api/clothes/:id/wear', async (req, res) => {
  try {
    const item = await Clothing.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.wearCount += 1;
    const updatedItem = await item.save();
    res.status(200).json(updatedItem);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// "CLEAN ITEM" ROUTE (PUT)
app.put('/api/clothes/:id/clean', async (req, res) => {
  try {
    const item = await Clothing.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.wearCount = 0;
    const updatedItem = await item.save();
    res.status(200).json(updatedItem);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Something went wrong!' });
  }
});
// --- (NEW) TEMPORARY TEST ROUTE ---
// This will list all models your API key can see
app.get('/api/test-ai', async (req, res) => {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;
    
    console.log("Calling Google to list models...");
    
    const response = await axios.get(url);
    
    console.log("SUCCESS! Here are your available models:");
    console.log(response.data.models);
    
    res.json(response.data.models);

  } catch (err) {
    console.log("--- ERROR LISTING MODELS ---");
    console.log(err.response ? err.response.data : err.message);
    res.status(500).json({ error: 'Failed to list models' });
  }
});
// ------------------------------------

// --- "AI OUTFIT" API ROUTE (POST) ---
app.post('/api/suggest-outfit', async (req, res) => {
  try {
    // 1. Get all the data from the React app
    const { weather, events, clothes } = req.body;

    // 2. Create a detailed prompt for the AI
    const prompt = `
      You are a personal fashion stylist. Based on the following information, suggest one complete outfit (e.g., one shirt, one pair of pants, one pair of shoes) from my available clothes.
      
      - Today's Weather: ${JSON.stringify(weather)}
      - Today's Calendar Events: ${JSON.stringify(events.map(e => e.summary))}
      - My Available Clothes (These are the only items you can suggest): ${JSON.stringify(clothes.map(c => c.name))}
      
      Suggest a practical and stylish outfit. If there's an important event (like "Work Meeting"), suggest something more formal. If it's cold, suggest a hoodie or jacket.
      
      My outfit suggestion is:
    `;

    // 3. Call the AI
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // 4. Send the AI's text response back to React
    res.status(200).json({ suggestion: text });

  } catch (err) {
    // This will now catch any real errors
    console.log(err);
    res.status(500).json({ error: 'Something went wrong with the AI!' });
  }
});
// ------------------------------------
// 8. Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
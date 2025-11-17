const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const mongoose = require('mongoose');
const User = require('../models/User');

// Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      // If DB is not connected, create a temporary user object
      const tempUser = {
        id: profile.id,
        name: profile.displayName,
        email: profile.emails[0].value,
        avatar: profile.photos[0].value,
        provider: 'google'
      };
      return done(null, tempUser);
    }

    // Check if user already exists
    let existingUser = await User.findOne({ googleId: profile.id });
    
    if (existingUser) {
      return done(null, existingUser);
    }
    
    // If not, create new user
    const newUser = await new User({
      googleId: profile.id,
      email: profile.emails[0].value,
      name: profile.displayName,
      avatar: profile.photos[0].value,
      provider: 'google'
    }).save();
    
    done(null, newUser);
  } catch (err) {
    // If database fails, create temporary user
    console.log('Database error, using temporary session:', err.message);
    const tempUser = {
      id: profile.id,
      name: profile.displayName,
      email: profile.emails[0].value,
      avatar: profile.photos[0].value,
      provider: 'google'
    };
    done(null, tempUser);
  }
}));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id || user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      // If DB is not connected, try to find user in temp storage
      const tempUsersStorage = global.tempUsersStorage || [];
      const tempUser = tempUsersStorage.find(u => u._id === id);
      if (tempUser) {
        return done(null, tempUser);
      }
      // Fallback to minimal user object
      const fallbackUser = { _id: id, id: id, name: 'User', email: 'user@example.com' };
      return done(null, fallbackUser);
    }

    const user = await User.findById(id);
    if (user) {
      done(null, user);
    } else {
      // Try temp storage as fallback
      const tempUsersStorage = global.tempUsersStorage || [];
      const tempUser = tempUsersStorage.find(u => u._id === id);
      if (tempUser) {
        return done(null, tempUser);
      }
      // Create temp user if not found anywhere
      const fallbackUser = { _id: id, id: id, name: 'User', email: 'user@example.com' };
      done(null, fallbackUser);
    }
  } catch (err) {
    console.log('Deserialization error:', err.message);
    // Try temp storage on error
    const tempUsersStorage = global.tempUsersStorage || [];
    const tempUser = tempUsersStorage.find(u => u._id === id);
    if (tempUser) {
      return done(null, tempUser);
    }
    // Create temp user on error
    const fallbackUser = { _id: id, id: id, name: 'User', email: 'user@example.com' };
    done(null, fallbackUser);
  }
});

module.exports = passport;

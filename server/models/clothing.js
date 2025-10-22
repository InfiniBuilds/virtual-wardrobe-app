const mongoose = require('mongoose');

// This is the "Schema" (the blueprint)
// It tells MongoDB what fields each "Document" (clothing item) will have.
const clothingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true // This means every item MUST have a name
  },
  category: {
    type: String,
    required: true // 'shirt', 'pants', 'shoes', etc.
  },
  imageUrl: {
    type: String,
    required: true // The path to the uploaded image
  },
  wearCount: {
    type: Number,
    default: 0 // Automatically starts at 0 when created
  },
  createdAt: {
    type: Date,
    default: Date.now // Automatically sets the upload date
  }
});

// This creates the "Model"
// A model is the tool that lets you create, find, update, and delete clothes.
// Mongoose will automatically create a "collection" named "clothings" (plural)
module.exports = mongoose.model('Clothing', clothingSchema);

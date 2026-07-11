const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  category: {
    type: String,
    enum: ['veg', 'non-veg', 'vegan'],
    required: true,
  },
  image: { type: String, default: '' },
  ingredients: [String],
  isAvailable: { type: Boolean, default: true },
  isPopular: { type: Boolean, default: false },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
}, { timestamps: true });

module.exports = mongoose.model('Pizza', pizzaSchema);

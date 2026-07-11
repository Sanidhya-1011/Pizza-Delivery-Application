const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['base', 'sauce', 'cheese', 'veggie', 'meat'],
    required: true,
  },
  stock: { type: Number, required: true, min: 0, default: 50 },
  threshold: { type: Number, default: 20 },
  unit: { type: String, default: 'units' },
  price: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  alertSent: { type: Boolean, default: false }, // track if low-stock alert was sent
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventoryItemSchema);

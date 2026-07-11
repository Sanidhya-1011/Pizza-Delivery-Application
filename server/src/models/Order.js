const mongoose = require('mongoose');

const customPizzaSchema = new mongoose.Schema({
  base: { type: String, required: true },
  sauce: { type: String, required: true },
  cheese: { type: String, required: true },
  veggies: [String],
  meats: [String],
});

const orderItemSchema = new mongoose.Schema({
  type: { type: String, enum: ['preset', 'custom'], required: true },
  // For preset pizza
  pizza: { type: mongoose.Schema.Types.ObjectId, ref: 'Pizza' },
  pizzaName: String,
  // For custom pizza
  customPizza: customPizzaSchema,
  quantity: { type: Number, required: true, min: 1, default: 1 },
  price: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  userEmail: String,
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'order_received', 'in_kitchen', 'sent_to_delivery', 'delivered', 'cancelled'],
    default: 'pending',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  deliveryAddress: { type: String, required: true },
  phone: String,
  notes: String,
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
  }],
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);

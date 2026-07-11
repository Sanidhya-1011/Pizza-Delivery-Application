const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect, verifiedOnly } = require('../middleware/auth');

// @route   GET /api/orders/my-orders
// @desc    Get all orders for the logged-in user
router.get('/my-orders', protect, verifiedOnly, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.pizza', 'name price image');
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get a single order by ID (user can only access their own)
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.pizza', 'name price image');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Only allow the order owner or admin
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

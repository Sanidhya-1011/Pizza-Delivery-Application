const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes are protected
router.use(protect, adminOnly);

// ==================== INVENTORY ====================

// @route   GET /api/admin/inventory/stats  ← MUST be before /:id routes
router.get('/inventory/stats', async (req, res) => {
  try {
    const stats = await Inventory.aggregate([
      {
        $group: {
          _id: '$category',
          totalItems: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          lowStockItems: {
            $sum: { $cond: [{ $lt: ['$stock', '$threshold'] }, 1, 0] },
          },
        },
      },
    ]);
    const totalLowStock = await Inventory.countDocuments({
      $expr: { $lt: ['$stock', '$threshold'] },
    });
    res.json({ success: true, stats, totalLowStock });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   GET /api/admin/inventory
router.get('/inventory', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    const items = await Inventory.find(filter).sort({ category: 1, name: 1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   POST /api/admin/inventory
router.post('/inventory', async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json({ success: true, item });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/inventory/:id
router.put('/inventory/:id', async (req, res) => {
  try {
    const { stock, threshold, name, price, isAvailable } = req.body;
    const updateData = {};
    if (stock !== undefined) updateData.stock = stock;
    if (threshold !== undefined) updateData.threshold = threshold;
    if (name) updateData.name = name;
    if (price !== undefined) updateData.price = price;
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;

    // Reset alertSent if stock is restocked above threshold
    if (stock !== undefined) {
      const item = await Inventory.findById(req.params.id);
      if (item && stock >= item.threshold) {
        updateData.alertSent = false;
      }
    }

    const item = await Inventory.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   DELETE /api/admin/inventory/:id
router.delete('/inventory/:id', async (req, res) => {
  try {
    await Inventory.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Item deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ==================== ORDERS ====================

// @route   GET /api/admin/orders/stats  ← MUST be before /:id routes
router.get('/orders/stats', async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({
      status: { $in: ['order_received', 'in_kitchen', 'sent_to_delivery'] },
    });
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
    const cancelledOrders = await Order.countDocuments({ status: 'cancelled' });
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const statusBreakdown = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Today's orders
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayOrders = await Order.countDocuments({ createdAt: { $gte: startOfDay } });
    const todayRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: startOfDay } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue: revenue[0]?.total || 0,
        todayOrders,
        todayRevenue: todayRevenue[0]?.total || 0,
        statusBreakdown,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   GET /api/admin/orders
router.get('/orders', async (req, res) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'name email phone');

    res.json({
      success: true,
      orders,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   PATCH /api/admin/orders/:id/status  (Task 9 + Task 10)
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['order_received', 'in_kitchen', 'sent_to_delivery', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date(), note: note || '' });
    await order.save();

    // Emit Socket.io event to the user's order room (Task 10 — real-time)
    const io = req.app.get('io');
    if (io) {
      // Notify the customer tracking their order
      io.to(`order_${order._id}`).emit('order_status_update', {
        orderId: order._id,
        status: order.status,
        statusHistory: order.statusHistory,
        updatedAt: new Date(),
      });
      // Notify admin room too (to refresh admin order lists)
      io.to('admin_room').emit('order_updated', {
        orderId: order._id,
        status: order.status,
        userName: order.userName || order.user?.name,
      });
    }

    res.json({ success: true, message: 'Order status updated!', order });
  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   GET /api/admin/orders/:id
router.get('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ==================== USERS ====================

// @route   GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

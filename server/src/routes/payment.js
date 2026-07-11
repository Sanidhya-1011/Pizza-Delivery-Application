const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const razorpay = require('../utils/razorpay');
const Order = require('../models/Order');
const { protect, verifiedOnly } = require('../middleware/auth');

// @route   POST /api/payment/create-order
// @desc    Create a Razorpay order
router.post('/create-order', protect, verifiedOnly, async (req, res) => {
  try {
    const { amount } = req.body; // amount in rupees

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount.' });
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
      },
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.json({
      success: true,
      order: razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay order error:', error);
    res.status(500).json({ success: false, message: 'Payment gateway error. Please try again.' });
  }
});

// @route   POST /api/payment/verify
// @desc    Verify payment signature and place order
router.post('/verify', protect, verifiedOnly, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData,
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const isValid = expectedSignature === razorpay_signature;

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Payment verification failed.' });
    }

    // Create order in DB
    const { deductInventory } = require('../utils/stockAlert');

    const order = await Order.create({
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      deliveryAddress: orderData.deliveryAddress,
      phone: orderData.phone || req.user.phone,
      status: 'order_received',
      paymentStatus: 'paid',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      statusHistory: [{ status: 'order_received', note: 'Payment confirmed via Razorpay' }],
    });

    // Deduct inventory and check for low stock
    try {
      await deductInventory(orderData.items);
    } catch (invError) {
      console.error('Inventory deduction error:', invError.message);
    }

    // Notify admin via socket
    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('new_order', {
        orderId: order._id,
        userName: req.user.name,
        totalAmount: orderData.totalAmount,
        itemCount: orderData.items.length,
      });
    }

    // Send confirmation email
    try {
      const { sendOrderConfirmationEmail } = require('../utils/email');
      await sendOrderConfirmationEmail(req.user.email, req.user.name, order);
    } catch (emailErr) {
      console.error('Order confirmation email error:', emailErr.message);
    }

    res.json({
      success: true,
      message: 'Order placed successfully!',
      order,
    });
  } catch (error) {
    console.error('Payment verify error:', error);
    res.status(500).json({ success: false, message: 'Server error while placing order.' });
  }
});

// @route   POST /api/payment/test-success
// @desc    Simulate successful payment in test mode (no signature needed)
router.post('/test-success', protect, verifiedOnly, async (req, res) => {
  try {
    const { orderData } = req.body;
    const { deductInventory } = require('../utils/stockAlert');

    const order = await Order.create({
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      deliveryAddress: orderData.deliveryAddress || 'Test Address',
      phone: orderData.phone || req.user.phone || '9999999999',
      status: 'order_received',
      paymentStatus: 'paid',
      razorpayOrderId: `test_${Date.now()}`,
      razorpayPaymentId: `test_pay_${Date.now()}`,
      statusHistory: [{ status: 'order_received', note: 'Test payment success' }],
    });

    try {
      await deductInventory(orderData.items);
    } catch (invError) {
      console.error('Inventory deduction error:', invError.message);
    }

    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('new_order', {
        orderId: order._id,
        userName: req.user.name,
        totalAmount: orderData.totalAmount,
      });
    }

    res.json({ success: true, message: 'Test order placed successfully!', order });
  } catch (error) {
    console.error('Test payment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

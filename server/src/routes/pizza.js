const express = require('express');
const router = express.Router();
const Pizza = require('../models/Pizza');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/pizzas
// @desc    Get all available pizzas
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { isAvailable: true };
    if (category && category !== 'all') filter.category = category;

    const pizzas = await Pizza.find(filter).sort({ isPopular: -1, rating: -1 });
    res.json({ success: true, pizzas });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// @route   GET /api/pizzas/:id
// @desc    Get single pizza
router.get('/:id', async (req, res) => {
  try {
    const pizza = await Pizza.findById(req.params.id);
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found.' });
    res.json({ success: true, pizza });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin only routes
// @route   POST /api/pizzas
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const pizza = await Pizza.create(req.body);
    res.status(201).json({ success: true, pizza });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/pizzas/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const pizza = await Pizza.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found.' });
    res.json({ success: true, pizza });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/pizzas/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Pizza.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Pizza deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

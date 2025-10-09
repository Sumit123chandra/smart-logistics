const express = require('express');
const router = express.Router();
const Delivery = require('../models/Delivery');
const { protect } = require('../middleware/auth');

// Get all deliveries
router.get('/', protect, async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .populate('order')
      .populate('warehouse', 'name code')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
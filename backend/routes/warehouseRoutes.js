const express = require('express');
const router = express.Router();
const Warehouse = require('../models/Warehouse');
const { protect, authorize } = require('../middleware/auth');

// Get all warehouses
router.get('/', protect, async (req, res) => {
  try {
    const warehouses = await Warehouse.find({ isActive: true })
      .populate('manager', 'name email');
    res.json({ success: true, data: warehouses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create warehouse
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, data: warehouse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
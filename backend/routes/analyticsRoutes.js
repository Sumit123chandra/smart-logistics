const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');

// AI Forecast endpoint
router.post('/forecast', protect, async (req, res) => {
  try {
    const { category, price } = req.body;
    
    // Call AI model API
    const response = await axios.post('http://localhost:5001/predict', {
      category,
      price: price || 1000
    });
    
    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    console.error('AI forecast error:', error);
    res.status(500).json({
      success: false,
      message: 'AI forecasting service unavailable',
      error: error.message
    });
  }
});

// 30-day forecast
router.post('/forecast/monthly', protect, async (req, res) => {
  try {
    const { category, price } = req.body;
    
    const response = await axios.post('http://localhost:5001/forecast/product', {
      category,
      price: price || 1000
    });
    
    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    console.error('Monthly forecast error:', error);
    res.status(500).json({
      success: false,
      message: 'Forecasting service unavailable'
    });
  }
});

module.exports = router;
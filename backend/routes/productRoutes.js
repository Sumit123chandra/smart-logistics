// ========================================
// PRODUCT/INVENTORY ROUTES
// File: backend/routes/productRoutes.js
// ========================================

const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

// ========================================
// @route   GET /api/products
// @desc    Get all products with filtering
// @access  Private
// ========================================
router.get('/', protect, async (req, res) => {
  try {
    const { category, minPrice, maxPrice, stockStatus, search } = req.query;

    // Build query
    let query = {};

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by stock status
    if (stockStatus === 'low') {
      query.$expr = { $lte: ['$quantity', '$minStockLevel'] };
    } else if (stockStatus === 'out') {
      query.quantity = 0;
    }

    // Search by name or SKU
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }

    // Execute query with pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const products = await Product.find(query)
      .populate('supplier', 'name email')
      .populate('warehouse', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      count: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// ========================================
// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Private
// ========================================
router.get('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('supplier', 'name email phone')
      .populate('warehouse', 'name code location');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
});

// ========================================
// @route   POST /api/products
// @desc    Create new product
// @access  Private (Admin, Supplier)
// ========================================
router.post('/', protect, authorize('admin', 'supplier'), async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      description,
      price,
      quantity,
      minStockLevel,
      maxStockLevel,
      warehouse,
      unit
    } = req.body;

    // Validation
    if (!name || !sku || !category || !price || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if SKU already exists
    const existingSKU = await Product.findOne({ sku });
    if (existingSKU) {
      return res.status(400).json({
        success: false,
        message: 'Product with this SKU already exists'
      });
    }

    // Create product
    const product = await Product.create({
      name,
      sku: sku.toUpperCase(),
      category,
      description,
      price,
      quantity,
      minStockLevel,
      maxStockLevel,
      supplier: req.user._id,
      warehouse,
      unit
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
});

// ========================================
// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Admin, Supplier)
// ========================================
router.put('/:id', protect, authorize('admin', 'supplier'), async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership (suppliers can only update their own products)
    if (req.user.role === 'supplier' && product.supplier.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product'
      });
    }

    // Update product
    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
});

// ========================================
// @route   DELETE /api/products/:id
// @desc    Delete product (soft delete)
// @access  Private (Admin only)
// ========================================
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Soft delete by setting isActive to false
    product.isActive = false;
    await product.save();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
});

// ========================================
// @route   PATCH /api/products/:id/stock
// @desc    Update product stock quantity
// @access  Private (Admin, Warehouse)
// ========================================
router.patch('/:id/stock', protect, authorize('admin', 'warehouse'), async (req, res) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add' or 'subtract'

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quantity'
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Update quantity
    if (operation === 'add') {
      product.quantity += quantity;
    } else if (operation === 'subtract') {
      if (product.quantity < quantity) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock'
        });
      }
      product.quantity -= quantity;
    } else {
      // Direct update
      product.quantity = quantity;
    }

    await product.save();

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update stock',
      error: error.message
    });
  }
});

// ========================================
// @route   GET /api/products/stats/overview
// @desc    Get inventory statistics
// @access  Private
// ========================================
router.get('/stats/overview', protect, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStock = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$quantity', '$minStockLevel'] }
    });
    const outOfStock = await Product.countDocuments({ quantity: 0, isActive: true });
    
    const totalValue = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: { $multiply: ['$price', '$quantity'] } } } }
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStock,
        outOfStock,
        totalInventoryValue: totalValue[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
});

module.exports = router;
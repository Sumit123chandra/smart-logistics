const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config();

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Get a user to be the supplier
    let supplier = await User.findOne({ role: 'supplier' });
    if (!supplier) {
      supplier = await User.create({
        name: 'Default Supplier',
        email: 'supplier@test.com',
        password: 'test123',
        role: 'supplier'
      });
    }

    // Sample products
    const products = [
      {
        name: 'Laptop Dell XPS 13',
        sku: 'LAP001',
        category: 'Electronics',
        description: 'High performance laptop',
        price: 75000,
        quantity: 50,
        minStockLevel: 10,
        supplier: supplier._id,
        unit: 'pcs'
      },
      {
        name: 'iPhone 15 Pro',
        sku: 'PHN001',
        category: 'Electronics',
        description: 'Latest iPhone model',
        price: 129000,
        quantity: 30,
        minStockLevel: 5,
        supplier: supplier._id,
        unit: 'pcs'
      },
      {
        name: 'Cotton T-Shirt',
        sku: 'CLO001',
        category: 'Clothing',
        description: 'Premium cotton t-shirt',
        price: 499,
        quantity: 200,
        minStockLevel: 50,
        supplier: supplier._id,
        unit: 'pcs'
      },
      {
        name: 'Rice 25kg',
        sku: 'FOOD001',
        category: 'Food',
        description: 'Basmati rice premium quality',
        price: 1500,
        quantity: 8,
        minStockLevel: 20,
        supplier: supplier._id,
        unit: 'kg'
      },
      {
        name: 'Paracetamol 500mg',
        sku: 'MED001',
        category: 'Medicine',
        description: 'Pain relief tablets',
        price: 20,
        quantity: 500,
        minStockLevel: 100,
        supplier: supplier._id,
        unit: 'box'
      }
    ];

    await Product.deleteMany({}); // Clear existing
    await Product.insertMany(products);

    console.log('✅ Sample products added!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

seedProducts();
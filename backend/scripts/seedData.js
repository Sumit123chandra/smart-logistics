const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config();
 // Load .env from backend root

const seedOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Get or create a retailer user
    let retailer = await User.findOne({ role: 'retailer' });
    if (!retailer) {
      retailer = await User.create({
        name: 'Default Retailer',
        email: 'retailer@test.com',
        password: 'test123',
        role: 'retailer'
      });
    }

    // Get all products
    const products = await Product.find();
    if (products.length === 0) {
      console.log('⚠️ No products found. Please seed products first.');
      process.exit(1);
    }

    // Clear existing orders
    await Order.deleteMany({});
    console.log('🧹 Cleared existing orders.');

    // Generate 50 sample orders
    const orders = [];
    for (let i = 0; i < 50; i++) {
      const randomProduct = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 5) + 1;

      const totalAmount = randomProduct.price * quantity;

      orders.push({
        retailer: retailer._id,
        items: [
          {
            product: randomProduct._id,
            quantity,
            price: randomProduct.price,
          },
        ],
        totalAmount,
        status: ['pending', 'shipped', 'delivered'][Math.floor(Math.random() * 3)],
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000), // random past 30 days
      });
    }

    // Insert orders into DB
    await Order.insertMany(orders);
    console.log(`✅ ${orders.length} sample orders added!`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding orders:', error);
    process.exit(1);
  }
};

seedOrders();

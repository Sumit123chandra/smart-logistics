// backend/scripts/seedOrders.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config({ path: '../.env' }); // Adjust path to point to your .env file

// A helper function to get a random integer
const getRandomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const seedOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected.');

    // Fetch all products and users from the database
    const products = await Product.find({});
    const users = await User.find({});

    if (products.length === 0 || users.length === 0) {
      console.log('⚠️ Please ensure you have products and users seeded first.');
      process.exit(1);
    }

    // Clear existing orders to start fresh
    await Order.deleteMany({});
    console.log('🧹 Cleared existing orders.');

    const ordersToCreate = [];
    const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

    // Create 100 sample orders
    for (let i = 0; i < 100; i++) {
      const randomUser = users[getRandomInt(0, users.length - 1)];

      const numItems = getRandomInt(1, 4);
      let items = [];
      let totalAmount = 0;

      for (let j = 0; j < numItems; j++) {
        const randomProduct = products[getRandomInt(0, products.length - 1)];
        const quantity = getRandomInt(1, 10);
        const itemPrice = randomProduct.price;

        items.push({
          product: randomProduct._id,
          quantity: quantity,
          price: itemPrice
        });
        totalAmount += itemPrice * quantity;
      }
      
      const randomStatus = statuses[getRandomInt(0, statuses.length - 1)];

      ordersToCreate.push({
        orderNumber: `ORD${1000 + i}`,
        customer: randomUser._id,
        items: items,
        totalAmount: totalAmount,
        status: randomStatus,
        shippingAddress: {
          street: `Random Street ${i + 1}`,
          city: `Random City`,
          state: `Random State`,
          pincode: `12345${i % 10}`,
          phone: `987654321${i % 10}`
        },
        createdAt: new Date(Date.now() - getRandomInt(1, 90) * 24 * 60 * 60 * 1000) // random date within the last 90 days
      });
    }

    // Insert all the generated orders
    await Order.insertMany(ordersToCreate);
    console.log(`✅ ${ordersToCreate.length} sample orders seeded successfully.`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding orders:', error);
    process.exit(1);
  }
};

seedOrders();
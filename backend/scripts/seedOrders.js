const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');
const Product = require('./models/Product');
const User = require('./models/User');

dotenv.config();

const seedOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Get all products
    const products = await Product.find();
    if (products.length === 0) throw new Error('No products found. Seed products first.');

    // Get all customers (role = 'customer')
    let customers = await User.find({ role: 'customer' });

    // If no customers, create some
    if (customers.length === 0) {
      customers = await User.insertMany([
        { name: 'John Doe', email: 'john@test.com', password: '123456', role: 'customer' },
        { name: 'Jane Smith', email: 'jane@test.com', password: '123456', role: 'customer' },
        { name: 'Alice Brown', email: 'alice@test.com', password: '123456', role: 'customer' }
      ]);
    }

    // Clear existing orders
    await Order.deleteMany({});

    const ordersToCreate = [];

    for (let i = 1; i <= 100; i++) {
      const randomCustomer = customers[Math.floor(Math.random() * customers.length)];

      const numItems = Math.floor(Math.random() * 3) + 1; // 1-3 items
      const items = [];

      for (let j = 0; j < numItems; j++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const quantity = Math.floor(Math.random() * 5) + 1; // 1-5 qty
        items.push({
          product: product._id,
          quantity,
          price: product.price
        });
      }

      const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

      ordersToCreate.push({
        orderNumber: `ORD${1000 + i}`,
        user: randomCustomer._id,
        items,
        totalAmount,
        status: ['Pending', 'Confirmed', 'Processing', 'Shipped'][Math.floor(Math.random() * 4)],
        shippingAddress: {
          street: '123 Test Street',
          city: 'TestCity',
          state: 'TestState',
          pincode: '123456',
          phone: '9876543210'
        },
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 1000000000)) // random past date
      });
    }

    await Order.insertMany(ordersToCreate);
    console.log('✅ 100 Orders seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedOrders();

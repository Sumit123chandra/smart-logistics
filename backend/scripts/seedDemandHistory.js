const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const DemandHistory = require('../models/DemandHistory');

dotenv.config({ path: '../.env' });

const seedDemandHistory = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing demand history data
    await DemandHistory.deleteMany({});
    console.log('🗑️ Existing demand history cleared');

    // Fetch some products
    const products = await Product.find().limit(3);
    if (products.length === 0) {
      console.log('❌ No products found. Please run the product seeder first.');
      process.exit(1);
    }

    // Generate and save sample demand history data
    const historyData = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) { // Generate data for the last 30 days
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      products.forEach(product => {
        const quantity = Math.floor(Math.random() * 50) + 1; // Random quantity between 1 and 50
        historyData.push({
          product: product._id,
          date: date,
          quantity: quantity,
          price: product.price,
          warehouse: product.warehouse,
          season: ['Winter', 'Spring', 'Summer', 'Autumn'][Math.floor(Math.random() * 4)],
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][date.getDay()]
        });
      });
    }

    await DemandHistory.insertMany(historyData);
    console.log(`🎉 Successfully added ${historyData.length} demand history entries!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding demand history:', error);
    process.exit(1);
  }
};

seedDemandHistory();
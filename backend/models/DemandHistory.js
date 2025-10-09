const mongoose = require('mongoose');
const demandHistorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  price: Number,
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse'
  },
  season: {
    type: String,
    enum: ['Spring', 'Summer', 'Autumn', 'Winter']
  },
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  isHoliday: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries
demandHistorySchema.index({ product: 1, date: 1 });

module.exports = mongoose.model('DemandHistory', demandHistorySchema);
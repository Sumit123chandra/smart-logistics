const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  trackingNumber: {
    type: String,
    unique: true
  },
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse'
  },
  driver: {
    name: String,
    phone: String,
    vehicleNumber: String
  },
  route: {
    origin: {
      lat: Number,
      lng: Number,
      address: String
    },
    destination: {
      lat: Number,
      lng: Number,
      address: String
    },
    distance: Number, // in km
    estimatedTime: Number, // in minutes
    optimizedRoute: [String] // Array of waypoints
  },
  status: {
    type: String,
    enum: ['Assigned', 'Picked', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed'],
    default: 'Assigned'
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  deliveredDate: Date,
  signature: String,
  notes: String
}, {
  timestamps: true
});

// Auto-generate tracking number
deliverySchema.pre('save', async function(next) {
  if (this.isNew && !this.trackingNumber) {
    const count = await mongoose.model('Delivery').countDocuments();
    this.trackingNumber = `TRK${String(count + 1).padStart(8, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Delivery', deliverySchema);

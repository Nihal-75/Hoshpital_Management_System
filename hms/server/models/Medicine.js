const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  category: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  stockQuantity: {
    type: Number,
    required: true,
    default: 0,
  },
  minStockLevel: {
    type: Number,
    required: true,
    default: 10,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  manufacturer: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);

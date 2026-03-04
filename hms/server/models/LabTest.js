const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  price: {
    type: Number,
    required: true,
  },
  department: {
    type: String,
    default: 'Pathology',
  },
  tat: {
    type: String,
    default: '2 Hours',
  }
}, { timestamps: true });

module.exports = mongoose.model('LabTest', labTestSchema);

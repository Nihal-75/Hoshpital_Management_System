const mongoose = require('mongoose');

const labRecordSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  testName: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid'],
    default: 'Pending',
  },
  status: {
    type: String,
    enum: ['Requested', 'Pending', 'Completed'],
    default: 'Requested',
  },
  results: {
    type: String, // Clinical findings
  },
  reportDate: {
    type: Date,
  },
  notes: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('LabRecord', labRecordSchema);

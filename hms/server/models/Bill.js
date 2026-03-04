const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  items: [{
    description: { type: String, required: true },
    amount: { type: Number, required: true },
  }],
  totalAmount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['Unpaid', 'Paid', 'Partially Paid'],
    default: 'Unpaid',
  },
  dueDate: {
    type: Date,
    required: true,
  },
  paymentMethod: {
    type: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }
}, { timestamps: true });

billSchema.index({ status: 1 });
billSchema.index({ patient: 1 });

module.exports = mongoose.model('Bill', billSchema);

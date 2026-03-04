const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  timeSlot: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Cancelled', 'Completed', 'Pending'],
    default: 'Scheduled',
  },
  reason: {
    type: String,
    required: true,
  },
  attended: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

appointmentSchema.index({ date: 1 });
appointmentSchema.index({ patient: 1 });
appointmentSchema.index({ doctor: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);

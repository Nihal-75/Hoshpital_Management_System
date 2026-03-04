const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Book new appointment
// @route   POST /api/appointments
// @access  Private
const bookAppointment = async (req, res) => {
  try {
    const { patient, doctor, date, timeSlot, reason } = req.body;

    // Check if appointment already exists for doctor at same date/time
    const existingAppointment = await Appointment.findOne({
      doctor,
      date,
      timeSlot,
      status: 'Scheduled',
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'Doctor is already booked for this time slot' });
    }

    const appointment = await Appointment.create({
      patient,
      doctor,
      date,
      timeSlot,
      reason,
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all appointments (Role-based filtering)
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'Doctor') {
      query.doctor = req.user._id;
    } else if (req.user.role === 'Patient') {
      // In a real app, we'd relate Patient model to User model
      // For this MVP, we'll filter by patient name in records or similar
      // Assuming user ID matches patient record for simplicity in this demo
      query.patient = req.user._id;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name')
      .populate('doctor', 'name')
      .sort({ date: 1, timeSlot: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (appointment) {
      appointment.status = 'Cancelled';
      await appointment.save();
      res.json({ message: 'Appointment cancelled' });
    } else {
      res.status(404).json({ message: 'Appointment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check doctor availability
// @route   GET /api/appointments/check-availability
// @access  Private
const checkAvailability = async (req, res) => {
  const { doctor, date } = req.query;
  try {
    const bookedSlots = await Appointment.find({ doctor, date, status: 'Scheduled' }).select('timeSlot');
    const allSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
    
    const availableSlots = allSlots.filter(slot => !bookedSlots.some(b => b.timeSlot === slot));
    res.json(availableSlots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all doctors list (for booking)
// @route   GET /api/appointments/doctors
// @access  Private
const getDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'Doctor' }).select('name _id');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark appointment as attended
// @route   PUT /api/appointments/:id/attend
// @access  Private (Doctor)
const markAttended = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (appointment) {
      appointment.attended = true;
      appointment.status = 'Completed';
      await appointment.save();
      res.json({ message: 'Appointment marked as attended and completed' });
    } else {
      res.status(404).json({ message: 'Appointment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private (Admin)
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (appointment) {
      await appointment.deleteOne();
      res.json({ message: 'Appointment purged from institutional records' });
    } else {
      res.status(404).json({ message: 'Appointment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  bookAppointment,
  getAppointments,
  cancelAppointment,
  checkAvailability,
  getDoctors,
  markAttended,
  deleteAppointment
};

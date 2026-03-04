const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getAppointments,
  cancelAppointment,
  checkAvailability,
  getDoctors,
  markAttended,
  deleteAppointment
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .post(protect, bookAppointment)
  .get(protect, getAppointments);

router.get('/doctors', protect, getDoctors);
router.get('/check-availability', protect, checkAvailability);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/attend', protect, authorize('Doctor'), markAttended);
router.delete('/:id', protect, authorize('Admin'), deleteAppointment);

module.exports = router;

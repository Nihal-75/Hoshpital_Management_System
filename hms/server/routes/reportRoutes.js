const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getRevenueTrends,
  getAppointmentSummary,
  getDoctorWorkload,
  getStaffActivity
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All report routes are Admin only
router.use(protect, authorize('Admin'));

router.get('/stats', getDashboardStats);
router.get('/revenue-trends', getRevenueTrends);
router.get('/appointments-summary', getAppointmentSummary);
 router.get('/doctor-workload', getDoctorWorkload);
 router.get('/staff-activity', getStaffActivity);

module.exports = router;

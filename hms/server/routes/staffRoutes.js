const express = require('express');
const router = express.Router();
const { getStaffList, updateStaffProfile, registerStaff, deleteStaff } = require('../controllers/staffController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, authorize('Admin'), getStaffList)
  .post(protect, authorize('Admin'), registerStaff);

router.route('/:id')
  .put(protect, updateStaffProfile)
  .delete(protect, authorize('Admin'), deleteStaff);

module.exports = router;

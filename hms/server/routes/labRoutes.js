const express = require('express');
const router = express.Router();
const { 
  requestTest, 
  getLabRecords, 
  uploadResult, 
  getLabRecordsByPatient,
  deleteLabRecord,
  addTest,
  getAvailableTests,
  deleteTest
} = require('../controllers/labController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/patient/:patientId', protect, getLabRecordsByPatient);

router.route('/tests')
  .get(protect, getAvailableTests)
  .post(protect, authorize('Admin'), addTest);

router.route('/tests/:id')
  .delete(protect, authorize('Admin'), deleteTest);

router.route('/')
  .post(protect, authorize('Doctor', 'Admin'), requestTest)
  .get(protect, getLabRecords);

router.route('/:id')
  .put(protect, authorize('Staff', 'Admin'), uploadResult)
  .delete(protect, authorize('Admin'), deleteLabRecord);

module.exports = router;

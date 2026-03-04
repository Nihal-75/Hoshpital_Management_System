const express = require('express');
const router = express.Router();
const {
  addPatient,
  getPatients,
  getPatientById,
  addMedicalRecord,
  updatePatient,
  deletePatient,
  addNotice
} = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');
const { body, validationResult } = require('express-validator');
const { authorize } = require('../middleware/roleMiddleware');

const validatePatient = [
  body('name').notEmpty().withMessage('Name is required'),
  body('age').isInt({ min: 0 }).withMessage('Valid age is required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender'),
  body('contact').notEmpty().withMessage('Contact info is required'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    next();
  },
];

router.route('/')
  .post(protect, authorize('Admin', 'Doctor', 'Staff'), validatePatient, addPatient)
  .get(protect, authorize('Admin', 'Doctor', 'Staff'), getPatients);

router.route('/:id')
  .get(protect, getPatientById)
  .put(protect, authorize('Admin', 'Doctor', 'Staff'), updatePatient)
  .delete(protect, authorize('Admin'), deletePatient);
 
router.post('/:id/medical-history', protect, authorize('Doctor'), addMedicalRecord);
router.post('/:id/notices', protect, authorize('Doctor', 'Admin'), addNotice);

module.exports = router;

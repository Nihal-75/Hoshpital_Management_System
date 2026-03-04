const express = require('express');
const router = express.Router();
const {
  generateBill,
  getBills,
  updatePaymentStatus,
  getBillById,
  deleteBill,
  getBillsByPatient
} = require('../controllers/billingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .post(protect, authorize('Admin', 'Staff'), generateBill)
  .get(protect, getBills);

router.route('/:id')
  .get(protect, getBillById)
  .put(protect, authorize('Admin', 'Staff'), updatePaymentStatus)
  .delete(protect, authorize('Admin'), deleteBill);

router.get('/patient/:patientId', protect, getBillsByPatient);

module.exports = router;

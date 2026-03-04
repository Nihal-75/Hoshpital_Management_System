const express = require('express');
const router = express.Router();
const {
  getMedicines,
  addMedicine,
  updateStock,
  dispenseMedicine,
  getMedsByPatient,
  deleteMedicine,
  deleteDispensedRecord,
  getAllDispensedRecords
} = require('../controllers/pharmacyController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, getMedicines)
  .post(protect, authorize('Admin', 'Staff'), addMedicine);

router.route('/:id')
  .delete(protect, authorize('Admin'), deleteMedicine);

router.put('/:id/stock', protect, authorize('Admin', 'Staff'), updateStock);
router.route('/dispense')
  .post(protect, authorize('Staff', 'Admin'), dispenseMedicine)
  .get(protect, authorize('Admin'), getAllDispensedRecords);

router.delete('/dispense/:id', protect, authorize('Admin'), deleteDispensedRecord);
router.get('/patient/:patientId', protect, getMedsByPatient);

module.exports = router;

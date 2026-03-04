const Medicine = require('../models/Medicine');
const DispensedMed = require('../models/DispensedMed');
const Patient = require('../models/Patient');

// @desc    Get all medicines
// @route   GET /api/pharmacy
// @access  Private
const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find().sort({ name: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new medicine
// @route   POST /api/pharmacy
// @access  Private (Admin/Staff)
const addMedicine = async (req, res) => {
  try {
    const medicineExists = await Medicine.findOne({ name: req.body.name });
    if (medicineExists) {
      return res.status(400).json({ message: 'Medicine already exists' });
    }

    const medicine = await Medicine.create(req.body);
    res.status(201).json(medicine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update stock level
// @route   PUT /api/pharmacy/:id/stock
// @access  Private (Admin/Staff)
const updateStock = async (req, res) => {
  try {
    const { quantity } = req.body;
    const medicine = await Medicine.findById(req.params.id);

    if (medicine) {
      medicine.stockQuantity = quantity;
      const updatedMedicine = await medicine.save();
      res.json(updatedMedicine);
    } else {
      res.status(404).json({ message: 'Medicine not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fulfill prescription (deduct stock and save record)
// @route   POST /api/pharmacy/dispense
// @access  Private (Staff/Admin)
const dispenseMedicine = async (req, res) => {
  try {
    let { patientId, items } = req.body; // items: [{ medicineId, quantity }]
    
    // Support Walk-in customers
    if (patientId === 'walk-in') {
      let walkInPatient = await Patient.findOne({ name: 'Walk-in Customer' });
      if (!walkInPatient) {
        walkInPatient = await Patient.create({
          name: 'Walk-in Customer',
          age: 0,
          gender: 'Other',
          contact: '0000000000',
          address: 'N/A',
          createdBy: req.user._id
        });
      }
      patientId = walkInPatient._id;
    }

    let totalAmount = 0;
    const recordItems = [];

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicineId);
      if (!medicine || medicine.stockQuantity < item.quantity) {
        throw new Error(`Insufficient stock for ${medicine?.name || 'unknown medicine'}`);
      }
      medicine.stockQuantity -= item.quantity;
      await medicine.save();

      recordItems.push({
        medicine: medicine._id,
        name: medicine.name,
        quantity: item.quantity,
        price: medicine.price
      });
      totalAmount += (medicine.price * item.quantity);
    }

    const dispensedRecord = await DispensedMed.create({
      patient: patientId,
      items: recordItems,
      totalAmount,
      dispensedBy: req.user._id
    });

    res.json({ message: 'Prescription dispensed successfully', record: dispensedRecord });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get dispensed medicines for a specific patient
// @route   GET /api/pharmacy/patient/:patientId
// @access  Private
const getMedsByPatient = async (req, res) => {
  try {
    const records = await DispensedMed.find({ patient: req.params.patientId })
      .populate('dispensedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    await medicine.deleteOne();
    res.json({ message: 'Medicine removed from registry' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete dispensed record
// @route   DELETE /api/pharmacy/dispense/:id
// @access  Private (Admin)
const deleteDispensedRecord = async (req, res) => {
  try {
    const record = await DispensedMed.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }
    
    // Optional: Revert stock if needed?
    // For now, just delete as requested for "full control"
    await record.deleteOne();
    res.json({ message: 'Dispensing record deleted permanently' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all dispensed records
// @route   GET /api/pharmacy/dispense
// @access  Private (Admin)
const getAllDispensedRecords = async (req, res) => {
  try {
    const records = await DispensedMed.find()
      .populate('patient', 'name')
      .populate('dispensedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMedicines,
  addMedicine,
  updateStock,
  dispenseMedicine,
  getMedsByPatient,
  deleteMedicine,
  deleteDispensedRecord,
  getAllDispensedRecords
};

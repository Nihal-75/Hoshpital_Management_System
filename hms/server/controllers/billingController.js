const Bill = require('../models/Bill');

// @desc    Generate a new bill
// @route   POST /api/billing
// @access  Private (Admin/Staff)
const generateBill = async (req, res) => {
  try {
    const { patient, items, dueDate, paymentMethod } = req.body;
    
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

    const bill = await Bill.create({
      patient,
      items,
      totalAmount,
      dueDate,
      paymentMethod,
      createdBy: req.user._id
    });

    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bills (Role-based filtering)
// @route   GET /api/billing
// @access  Private
const getBills = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Patient') {
      // Logic would be more complex in real app (matching patient id to user id)
      if (req.query.patient) query.patient = req.query.patient;
    }

    const bills = await Bill.find(query)
      .populate('patient', 'name')
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update billing payment status
// @route   PUT /api/billing/:id
// @access  Private (Admin/Staff)
const updatePaymentStatus = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (bill) {
      bill.status = req.body.status || bill.status;
      bill.paymentMethod = req.body.paymentMethod || bill.paymentMethod;
      const updatedBill = await bill.save();
      res.json(updatedBill);
    } else {
      res.status(404).json({ message: 'Bill not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single bill detail
// @route   GET /api/billing/:id
// @access  Private
const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate('patient', 'name age gender address contact');
    if (bill) {
      res.json(bill);
    } else {
      res.status(404).json({ message: 'Bill not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete bill
// @route   DELETE /api/billing/:id
// @access  Private (Admin)
const deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (bill) {
      await bill.deleteOne();
      res.json({ message: 'Financial record purged by administration' });
    } else {
      res.status(404).json({ message: 'Bill not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get bills for a specific patient
// @route   GET /api/billing/patient/:patientId
// @access  Private
const getBillsByPatient = async (req, res) => {
  try {
    const bills = await Bill.find({ patient: req.params.patientId }).sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { generateBill, getBills, updatePaymentStatus, getBillById, deleteBill, getBillsByPatient };

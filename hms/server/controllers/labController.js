const LabRecord = require('../models/LabRecord');
const LabTest = require('../models/LabTest');

// @desc    Request a new lab test
// @route   POST /api/lab
// @access  Private (Doctor/Admin)
const requestTest = async (req, res) => {
  try {
    const { patient, testName, notes } = req.body;
    
    // Fetch test details for price
    const testDetails = await LabTest.findOne({ name: testName });
    if (!testDetails) {
      return res.status(404).json({ message: 'Test type not found in registry' });
    }

    const labRecord = await LabRecord.create({
      patient,
      requestedBy: req.user._id,
      testName,
      price: testDetails.price,
      notes
    });
    res.status(201).json(labRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all lab records (Role-based filtering)
// @route   GET /api/lab
// @access  Private
const getLabRecords = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Patient') {
      // Logic would be more complex in real app (matching patient id to user id)
      // For this demo, we'll fetch based on patient query param if provided
      if (req.query.patient) query.patient = req.query.patient;
    } else if (req.user.role === 'Doctor') {
      query.requestedBy = req.user._id;
    }

    const records = await LabRecord.find(query)
      .populate('patient', 'name')
      .populate('requestedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload test results
// @route   PUT /api/lab/:id
// @access  Private (Staff/Admin)
const uploadResult = async (req, res) => {
  try {
    const record = await LabRecord.findById(req.params.id);
    if (record) {
      record.results = req.body.results;
      record.status = 'Completed';
      record.reportDate = Date.now();
      const updatedRecord = await record.save();
      res.json(updatedRecord);
    } else {
      res.status(404).json({ message: 'Lab record not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get lab records for a specific patient
// @route   GET /api/lab/patient/:patientId
// @access  Private
const getLabRecordsByPatient = async (req, res) => {
  try {
    const records = await LabRecord.find({ patient: req.params.patientId })
      .populate('requestedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a lab record
// @route   DELETE /api/lab/:id
// @access  Private (Admin)
const deleteLabRecord = async (req, res) => {
  try {
    const record = await LabRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Lab record not found' });
    }
    await record.deleteOne();
    res.json({ message: 'Lab record removed permanently' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Lab Test Registry Management (Admin Only) ---

// @desc    Add a new test type to registry
// @route   POST /api/lab/tests
// @access  Private (Admin)
const addTest = async (req, res) => {
  try {
    const test = await LabTest.create(req.body);
    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all available tests
// @route   GET /api/lab/tests
// @access  Private
const getAvailableTests = async (req, res) => {
  try {
    const tests = await LabTest.find().sort({ name: 1 });
    res.json(tests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a test type
// @route   DELETE /api/lab/tests/:id
// @access  Private (Admin)
const deleteTest = async (req, res) => {
  try {
    const test = await LabTest.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }
    await test.deleteOne();
    res.json({ message: 'Test removed from registry' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  requestTest, 
  getLabRecords, 
  uploadResult, 
  getLabRecordsByPatient,
  deleteLabRecord,
  addTest,
  getAvailableTests,
  deleteTest
};

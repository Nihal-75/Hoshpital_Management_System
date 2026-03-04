const Patient = require('../models/Patient');

// @desc    Add new patient
// @route   POST /api/patients
// @access  Private (Admin, Doctor, Staff)
const addPatient = async (req, res) => {
  try {
    const { name, age, gender, contact, address, bloodGroup, roomNumber, foodService } = req.body;
 
     const patient = await Patient.create({
       name,
       age,
       gender,
       contact,
       address,
       bloodGroup,
       roomNumber,
       foodService,
       createdBy: req.user._id,
     });
 
     res.status(201).json(patient);
   } catch (error) {
     res.status(500).json({ message: error.message });
   }
 };

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private (Admin, Doctor, Staff)
const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find({}).sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Private
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('medicalHistory.doctor', 'name role');

    if (patient) {
      res.json(patient);
    } else {
      res.status(404).json({ message: 'Patient not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add medical record to patient
// @route   POST /api/patients/:id/medical-history
// @access  Private (Doctor)
const addMedicalRecord = async (req, res) => {
  try {
    const { diagnosis, treatment, notes } = req.body;
    const patient = await Patient.findById(req.params.id);

    if (patient) {
      const record = {
        diagnosis,
        treatment,
        notes,
        doctor: req.user._id,
      };

      patient.medicalHistory.push(record);
      await patient.save();
      res.status(201).json(patient);
    } else {
      res.status(404).json({ message: 'Patient not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update patient details
// @route   PUT /api/patients/:id
// @access  Private
const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (patient) {
      patient.name = req.body.name || patient.name;
      patient.age = req.body.age || patient.age;
      patient.gender = req.body.gender || patient.gender;
      patient.contact = req.body.contact || patient.contact;
      patient.address = req.body.address || patient.address;
      patient.bloodGroup = req.body.bloodGroup || patient.bloodGroup;
      patient.roomNumber = req.body.roomNumber || patient.roomNumber;
      patient.foodService = req.body.hasOwnProperty('foodService') ? req.body.foodService : patient.foodService;
 
       const updatedPatient = await patient.save();
       res.json(updatedPatient);
     } else {
       res.status(404).json({ message: 'Patient not found' });
     }
   } catch (error) {
     res.status(500).json({ message: error.message });
   }
 };
 
 // @desc    Delete patient
 // @route   DELETE /api/patients/:id
 // @access  Private (Admin)
 const deletePatient = async (req, res) => {
   try {
     const patient = await Patient.findById(req.params.id);
     if (patient) {
       await patient.deleteOne();
       res.json({ message: 'Patient removed from institutional registry' });
     } else {
       res.status(404).json({ message: 'Patient not found' });
     }
   } catch (error) {
     res.status(500).json({ message: error.message });
   }
 };
 
 // @desc    Add notice to patient
 // @route   POST /api/patients/:id/notices
 // @access  Private (Doctor, Admin)
 const addNotice = async (req, res) => {
   try {
     const { text } = req.body;
     const patient = await Patient.findById(req.params.id);
     if (patient) {
       patient.notices.push({
         text,
         sender: req.user._id,
         senderRole: req.user.role
       });
       await patient.save();
       res.status(201).json(patient);
     } else {
       res.status(404).json({ message: 'Patient not found' });
     }
   } catch (error) {
     res.status(500).json({ message: error.message });
   }
 };

module.exports = {
  addPatient,
  getPatients,
  getPatientById,
  addMedicalRecord,
  updatePatient,
  deletePatient,
  addNotice
};

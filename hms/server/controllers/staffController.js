const User = require('../models/User');

// @desc    Get all staff (Doctors + Admin Staff)
// @route   GET /api/staff
// @access  Private (Admin)
const getStaffList = async (req, res) => {
  try {
    const staff = await User.find({ role: { $in: ['Doctor', 'Staff'] } }).select('-password');
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new staff member (Admin only)
// @route   POST /api/staff
// @access  Private (Admin)
const registerStaff = async (req, res) => {
  const { name, email, password, role, department, specialization } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'Personnel node already exists in registry' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      department,
      specialization
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        specialization: user.specialization
      });
    } else {
      res.status(400).json({ message: 'Invalid personnel data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update staff profile
// @route   PUT /api/staff/:id
// @access  Private (Admin or Self)
const updateStaffProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.name = req.body.name || user.name;
      user.specialization = req.body.specialization || user.specialization;
      user.department = req.body.department || user.department;
      user.availability = req.body.availability || user.availability;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        role: updatedUser.role,
        specialization: updatedUser.specialization,
        department: updatedUser.department,
        availability: updatedUser.availability
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove staff member (Admin only)
// @route   DELETE /api/staff/:id
// @access  Private (Admin)
const deleteStaff = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      if (user.role === 'Admin') {
        return res.status(403).json({ message: 'Super Admin node cannot be terminated' });
      }
      await User.deleteOne({ _id: req.params.id });
      res.json({ message: 'Personnel access revoked successfully' });
    } else {
      res.status(404).json({ message: 'Personnel node not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStaffList, updateStaffProfile, registerStaff, deleteStaff };

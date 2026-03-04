const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');

    const adminEmail = 'nihalpandey636@gmail.com';
    const adminPassword = 'password123';

    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('Admin already exists. Updating password...');
      adminExists.password = adminPassword;
      adminExists.role = 'Admin';
      await adminExists.save();
      console.log('Admin updated successfully.');
    } else {
      console.log('Creating new Admin...');
      await User.create({
        name: 'Super Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'Admin'
      });
      console.log('Admin created successfully.');
    }

    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();

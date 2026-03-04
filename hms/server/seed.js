const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    let admin = await User.findOne({ email: 'nihakpandey636@gmail.com' });
    
    if (admin) {
      console.log('Admin user exists, updating password...');
      admin.password = 'nihal@@4321';
      admin.name = 'Nihal Admin'; // Set a name
      await admin.save();
    } else {
      console.log('Creating new Admin user...');
      admin = new User({
        name: 'Nihal Admin',
        email: 'nihakpandey636@gmail.com',
        password: 'nihal@@4321',
        role: 'Admin',
      });
      await admin.save();
    }

    console.log('Admin user setup complete');
    console.log('Email: nihakpandey636@gmail.com');
    console.log('Password: nihal@@4321');
    console.log('Admin user created successfully');
    console.log('Email: admin@hospital.com');
    console.log('Password: password123');
    process.exit();
  } catch (error) {
    console.error('CRITICAL Error during seeding:');
    if (error.stack) console.error(error.stack);
    else console.error(error);
    process.exit(1);
  }
};

seedAdmin();

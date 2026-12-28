require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const connectDB = require('../config/db');

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
      process.exit(1);
    }

    await connectDB();

    const normalizedEmail = email.toLowerCase().trim();
    const existingAdmin = await Admin.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log(`Admin account already exists for ${normalizedEmail}`);
      await mongoose.connection.close();
      process.exit(0);
    }

    await Admin.create({
      name: 'Saroj Enterprise Admin',
      email: normalizedEmail,
      password,
      role: 'admin',
    });

    console.log(`Initial admin account created successfully for ${normalizedEmail}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();

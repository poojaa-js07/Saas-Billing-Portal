require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seed = async () => {
  await connectDB();

  const existing = await User.findOne({ role: 'super_admin' });
  if (existing) {
    console.log('Super admin already exists:', existing.email);
    process.exit(0);
  }

  const superAdmin = await User.create({
    name: 'Super Admin',
    email: 'admin@billingportal.com',
    password: 'ChangeMe123!',
    role: 'super_admin',
    isEmailVerified: true,
  });

  console.log('Super admin created:', superAdmin.email, '(password: ChangeMe123!)');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

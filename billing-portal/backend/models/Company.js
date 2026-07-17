const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String },
    address: { type: String },
    gstNumber: { type: String },
    logoUrl: { type: String, default: '' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    subscriptionPlan: {
      type: String,
      enum: ['Free', 'Basic', 'Premium', 'Enterprise'],
      default: 'Free',
    },
    subscriptionExpiry: { type: Date },
    limits: {
      invoiceLimit: { type: Number, default: 20 },
      employeeLimit: { type: Number, default: 2 },
      storageLimitMB: { type: Number, default: 100 },
    },
    invoicePrefix: { type: String, default: 'INV' },
    invoiceCounter: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);

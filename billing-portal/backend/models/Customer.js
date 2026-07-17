const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // linked customer-portal login, optional
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String },
    gstNumber: { type: String },
    billingAddress: { type: String },
    shippingAddress: { type: String },
    notes: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

customerSchema.index({ companyId: 1, name: 'text', email: 'text', phone: 'text' });

module.exports = mongoose.model('Customer', customerSchema);

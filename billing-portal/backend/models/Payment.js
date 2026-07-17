const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ['cash', 'card', 'upi', 'bank_transfer', 'online', 'other'], default: 'cash' },
    // Architecture ready for a payment gateway (Razorpay/Stripe) without being wired live
    gateway: { type: String, enum: ['none', 'razorpay', 'stripe'], default: 'none' },
    gatewayPaymentId: { type: String },
    gatewayOrderId: { type: String },
    status: { type: String, enum: ['success', 'pending', 'failed'], default: 'success' },
    notes: { type: String },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);

const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    plan: { type: String, enum: ['Free', 'Basic', 'Premium', 'Enterprise'], required: true },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    amount: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    autoRenew: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);

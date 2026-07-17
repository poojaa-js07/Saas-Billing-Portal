const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    barcode: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    gstPercent: { type: Number, default: 0, min: 0, max: 100 },
    stock: { type: Number, default: 0, min: 0 },
    unit: { type: String, default: 'pcs' },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ companyId: 1, name: 'text', barcode: 'text' });

module.exports = mongoose.model('Product', productSchema);

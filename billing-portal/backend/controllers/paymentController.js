const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const { logActivity } = require('../utils/activityLogger');

// @route POST /api/payments
const recordPayment = async (req, res, next) => {
  try {
    const { invoiceId, amount, method, notes } = req.body;

    const invoice = await Invoice.findOne({ _id: invoiceId, companyId: req.companyId });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const balance = invoice.grandTotal - invoice.amountPaid;
    if (amount <= 0 || amount > balance + 0.01) {
      return res.status(400).json({ success: false, message: `Amount must be between 0 and ${balance.toFixed(2)}` });
    }

    const payment = await Payment.create({
      companyId: req.companyId,
      invoiceId,
      customerId: invoice.customerId,
      amount,
      method,
      notes,
      recordedBy: req.user._id,
    });

    invoice.amountPaid += amount;
    invoice.status = invoice.amountPaid >= invoice.grandTotal ? 'Paid' : 'Pending';
    await invoice.save();

    await logActivity(req, 'payment.recorded', 'Payment', payment._id, `Recorded payment of ₹${amount} for invoice ${invoice.invoiceNumber}`);
    res.status(201).json({ success: true, data: payment, invoiceStatus: invoice.status });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/payments?invoiceId=&customerId=
const getPayments = async (req, res, next) => {
  try {
    const { invoiceId, customerId, page = 1, limit = 10 } = req.query;
    const query = { companyId: req.companyId };
    if (invoiceId) query.invoiceId = invoiceId;
    if (customerId) query.customerId = customerId;

    const skip = (Number(page) - 1) * Number(limit);
    const [payments, total] = await Promise.all([
      Payment.find(query).populate('invoiceId', 'invoiceNumber grandTotal').populate('customerId', 'name').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Payment.countDocuments(query),
    ]);

    res.json({ success: true, data: payments, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/payments/pending - customers with an outstanding balance
const getPendingAmounts = async (req, res, next) => {
  try {
    const pending = await Invoice.aggregate([
      { $match: { companyId: req.companyId, status: { $ne: 'Cancelled' } } },
      { $addFields: { balance: { $subtract: ['$grandTotal', '$amountPaid'] } } },
      { $match: { balance: { $gt: 0 } } },
      {
        $group: {
          _id: '$customerId',
          totalPending: { $sum: '$balance' },
          invoiceCount: { $sum: 1 },
        },
      },
      { $lookup: { from: 'customers', localField: '_id', foreignField: '_id', as: 'customer' } },
      { $unwind: '$customer' },
      { $project: { customerName: '$customer.name', totalPending: 1, invoiceCount: 1 } },
      { $sort: { totalPending: -1 } },
    ]);

    res.json({ success: true, data: pending });
  } catch (err) {
    next(err);
  }
};

module.exports = { recordPayment, getPayments, getPendingAmounts };

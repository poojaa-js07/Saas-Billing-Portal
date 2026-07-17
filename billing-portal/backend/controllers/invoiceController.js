const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Company = require('../models/Company');
const { getNextInvoiceNumber } = require('../utils/invoiceNumber');
const { generateInvoicePDF } = require('../services/pdfService');
const { sendInvoiceEmail } = require('../services/emailService');
const { logActivity } = require('../utils/activityLogger');

// Calculates subtotal, discount, gst, and grand total server-side (never trust client math)
const computeTotals = (items) => {
  let subtotal = 0;
  let discountTotal = 0;
  let gstTotal = 0;

  const computedItems = items.map((item) => {
    const lineBase = item.price * item.quantity;
    const discount = item.discount || 0;
    const afterDiscount = lineBase - discount;
    const gst = (afterDiscount * (item.gstPercent || 0)) / 100;
    const total = afterDiscount + gst;

    subtotal += lineBase;
    discountTotal += discount;
    gstTotal += gst;

    return { ...item, total: Number(total.toFixed(2)) };
  });

  const grandTotal = subtotal - discountTotal + gstTotal;

  return {
    items: computedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discountTotal: Number(discountTotal.toFixed(2)),
    gstTotal: Number(gstTotal.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
};

const getInvoices = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { companyId: req.companyId };
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [invoices, total] = await Promise.all([
      Invoice.find(query).populate('customerId', 'name email phone').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Invoice.countDocuments(query),
    ]);

    res.json({ success: true, data: invoices, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, companyId: req.companyId }).populate('customerId');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

const createInvoice = async (req, res, next) => {
  try {
    const { customerId, items, dueDate, notes, termsAndConditions } = req.body;

    const customer = await Customer.findOne({ _id: customerId, companyId: req.companyId });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });

    // Enforce subscription invoice limit
    const company = await Company.findById(req.companyId);
    const invoiceCountThisMonth = await Invoice.countDocuments({
      companyId: req.companyId,
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
    });
    if (invoiceCountThisMonth >= company.limits.invoiceLimit) {
      return res.status(403).json({ success: false, message: 'Invoice limit reached for your subscription plan' });
    }

    const totals = computeTotals(items);
    const invoiceNumber = await getNextInvoiceNumber(req.companyId);

    const invoice = await Invoice.create({
      companyId: req.companyId,
      invoiceNumber,
      customerId,
      ...totals,
      dueDate,
      notes,
      termsAndConditions,
      createdBy: req.user._id,
    });

    await logActivity(req, 'invoice.created', 'Invoice', invoice._id, `Created invoice ${invoiceNumber}`);
    res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Paid', 'Pending', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId },
      { status },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    await logActivity(req, 'invoice.status_updated', 'Invoice', invoice._id, `Status changed to ${status}`);
    res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, message: 'Invoice deleted' });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/invoices/:id/pdf
const downloadInvoicePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, companyId: req.companyId }).populate('customerId');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const company = await Company.findById(req.companyId);

    const pdfBuffer = await generateInvoicePDF({
      company: { name: company.name, address: company.address, phone: company.phone, email: company.email, gstNumber: company.gstNumber },
      customer: invoice.customerId,
      invoice,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/invoices/:id/email
const emailInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, companyId: req.companyId }).populate('customerId');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    if (!invoice.customerId.email) {
      return res.status(400).json({ success: false, message: 'Customer has no email on file' });
    }

    const company = await Company.findById(req.companyId);
    const pdfBuffer = await generateInvoicePDF({
      company: { name: company.name, address: company.address, phone: company.phone, email: company.email, gstNumber: company.gstNumber },
      customer: invoice.customerId,
      invoice,
    });

    await sendInvoiceEmail(invoice.customerId.email, invoice.invoiceNumber, pdfBuffer);
    res.json({ success: true, message: 'Invoice emailed to customer' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  downloadInvoicePDF,
  emailInvoice,
};

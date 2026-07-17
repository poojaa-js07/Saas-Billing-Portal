const Customer = require('../models/Customer');
const { logActivity } = require('../utils/activityLogger');

// @route GET /api/customers?search=&page=&limit=
const getCustomers = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const query = { companyId: req.companyId };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [customers, total] = await Promise.all([
      Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Customer.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: customers,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, companyId: req.companyId });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

const createCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.create({
      ...req.body,
      companyId: req.companyId,
      createdBy: req.user._id,
    });
    await logActivity(req, 'customer.created', 'Customer', customer._id, `Created customer ${customer.name}`);
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    await logActivity(req, 'customer.updated', 'Customer', customer._id, `Updated customer ${customer.name}`);
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    await logActivity(req, 'customer.deleted', 'Customer', customer._id, `Deleted customer ${customer.name}`);
    res.json({ success: true, message: 'Customer deleted' });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/customers/export
const exportCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find({ companyId: req.companyId }).lean();
    const header = 'Name,Email,Phone,GSTNumber,BillingAddress\n';
    const rows = customers
      .map((c) => [c.name, c.email, c.phone, c.gstNumber, c.billingAddress].map((v) => `"${v || ''}"`).join(','))
      .join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=customers.csv');
    res.send(header + rows);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/customers/import  (expects { rows: [{name,email,phone,...}] } parsed client-side or via multer+csv-parse)
const importCustomers = async (req, res, next) => {
  try {
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No rows to import' });
    }
    const docs = rows.map((r) => ({ ...r, companyId: req.companyId, createdBy: req.user._id }));
    const created = await Customer.insertMany(docs, { ordered: false });
    res.status(201).json({ success: true, message: `${created.length} customers imported` });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  exportCustomers,
  importCustomers,
};

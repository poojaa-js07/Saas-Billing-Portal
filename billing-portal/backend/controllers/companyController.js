const Company = require('../models/Company');
const User = require('../models/User');

// @route GET /api/companies (super_admin only)
const getCompanies = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [companies, total] = await Promise.all([
      Company.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Company.countDocuments(query),
    ]);

    res.json({ success: true, data: companies, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

const getCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    const userCount = await User.countDocuments({ companyId: company._id });
    res.json({ success: true, data: { ...company.toObject(), userCount } });
  } catch (err) {
    next(err);
  }
};

const suspendCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, { status: 'suspended' }, { new: true });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (err) {
    next(err);
  }
};

const activateCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, { status: 'active' }, { new: true });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (err) {
    next(err);
  }
};

const updateCompanyPlan = async (req, res, next) => {
  try {
    const { subscriptionPlan, limits, subscriptionExpiry } = req.body;
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { subscriptionPlan, limits, subscriptionExpiry },
      { new: true }
    );
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCompanies, getCompany, suspendCompany, activateCompany, updateCompanyPlan };

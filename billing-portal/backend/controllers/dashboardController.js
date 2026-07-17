const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const User = require('../models/User');
const Payment = require('../models/Payment');
const ActivityLog = require('../models/ActivityLog');
const Company = require('../models/Company');

// @route GET /api/dashboard/company - company_admin / employee view
const getCompanyDashboard = async (req, res, next) => {
  try {
    const companyId = req.companyId;

    const [customerCount, productCount, employeeCount, invoiceStats, recentActivities] = await Promise.all([
      Customer.countDocuments({ companyId }),
      Product.countDocuments({ companyId }),
      User.countDocuments({ companyId, role: { $in: ['company_admin', 'employee'] } }),
      Invoice.aggregate([
        { $match: { companyId: require('mongoose').Types.ObjectId.createFromHexString(companyId.toString()) } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$amountPaid' },
            totalInvoices: { $sum: 1 },
            pendingAmount: { $sum: { $subtract: ['$grandTotal', '$amountPaid'] } },
          },
        },
      ]),
      ActivityLog.find({ companyId }).sort({ createdAt: -1 }).limit(10).populate('userId', 'name'),
    ]);

    const monthlyRevenue = await Invoice.aggregate([
      { $match: { companyId: require('mongoose').Types.ObjectId.createFromHexString(companyId.toString()) } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$amountPaid' },
          invoices: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      data: {
        cards: {
          revenue: invoiceStats[0]?.totalRevenue || 0,
          customers: customerCount,
          invoices: invoiceStats[0]?.totalInvoices || 0,
          products: productCount,
          employees: employeeCount,
          pendingAmount: invoiceStats[0]?.pendingAmount || 0,
        },
        monthlyRevenue,
        recentActivities,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/dashboard/super-admin
const getSuperAdminDashboard = async (req, res, next) => {
  try {
    const [companyCount, activeCompanyCount, totalUsers, revenueByCompany] = await Promise.all([
      Company.countDocuments(),
      Company.countDocuments({ status: 'active' }),
      User.countDocuments({ role: { $ne: 'super_admin' } }),
      Invoice.aggregate([
        { $group: { _id: '$companyId', revenue: { $sum: '$amountPaid' } } },
        { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
        { $unwind: '$company' },
        { $project: { companyName: '$company.name', revenue: 1 } },
        { $sort: { revenue: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const totalRevenue = revenueByCompany.reduce((sum, c) => sum + c.revenue, 0);

    res.json({
      success: true,
      data: {
        cards: {
          totalCompanies: companyCount,
          activeCompanies: activeCompanyCount,
          suspendedCompanies: companyCount - activeCompanyCount,
          totalUsers,
          totalRevenue,
        },
        revenueByCompany,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCompanyDashboard, getSuperAdminDashboard };

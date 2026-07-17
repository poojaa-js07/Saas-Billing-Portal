const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { scopeToCompany } = require('../middleware/tenant');
const { getCompanyDashboard, getSuperAdminDashboard } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/super-admin', protect, authorize('super_admin'), getSuperAdminDashboard);
router.get('/company', protect, scopeToCompany, authorize('company_admin', 'employee'), getCompanyDashboard);

module.exports = router;

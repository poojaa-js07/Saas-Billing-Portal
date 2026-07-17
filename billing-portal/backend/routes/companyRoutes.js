const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const {
  getCompanies,
  getCompany,
  suspendCompany,
  activateCompany,
  updateCompanyPlan,
} = require('../controllers/companyController');

const router = express.Router();

router.use(protect, authorize('super_admin'));

router.get('/', getCompanies);
router.get('/:id', getCompany);
router.put('/:id/suspend', suspendCompany);
router.put('/:id/activate', activateCompany);
router.put('/:id/plan', updateCompanyPlan);

module.exports = router;

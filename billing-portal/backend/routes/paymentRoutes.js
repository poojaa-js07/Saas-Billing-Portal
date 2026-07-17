const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { scopeToCompany } = require('../middleware/tenant');
const { recordPayment, getPayments, getPendingAmounts } = require('../controllers/paymentController');

const router = express.Router();

router.use(protect, scopeToCompany);

router.get('/pending', authorize('company_admin', 'employee'), getPendingAmounts);
router.route('/')
  .get(authorize('company_admin', 'employee', 'customer'), getPayments)
  .post(authorize('company_admin', 'employee'), recordPayment);

module.exports = router;

const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { scopeToCompany } = require('../middleware/tenant');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  exportCustomers,
  importCustomers,
} = require('../controllers/customerController');

const router = express.Router();

router.use(protect, scopeToCompany);

router.get('/export', authorize('company_admin', 'employee'), exportCustomers);
router.post('/import', authorize('company_admin', 'employee'), importCustomers);

router.route('/')
  .get(authorize('company_admin', 'employee'), getCustomers)
  .post(authorize('company_admin', 'employee'), createCustomer);

router.route('/:id')
  .get(authorize('company_admin', 'employee'), getCustomer)
  .put(authorize('company_admin', 'employee'), updateCustomer)
  .delete(authorize('company_admin'), deleteCustomer); // employees cannot delete

module.exports = router;

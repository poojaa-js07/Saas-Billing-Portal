const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { scopeToCompany } = require('../middleware/tenant');
const {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  downloadInvoicePDF,
  emailInvoice,
} = require('../controllers/invoiceController');

const router = express.Router();

router.use(protect, scopeToCompany);

router.route('/')
  .get(authorize('company_admin', 'employee'), getInvoices)
  .post(authorize('company_admin', 'employee'), createInvoice);

router.route('/:id')
  .get(authorize('company_admin', 'employee', 'customer'), getInvoice)
  .delete(authorize('company_admin'), deleteInvoice);

router.put('/:id/status', authorize('company_admin', 'employee'), updateInvoiceStatus);
router.get('/:id/pdf', authorize('company_admin', 'employee', 'customer'), downloadInvoicePDF);
router.post('/:id/email', authorize('company_admin', 'employee'), emailInvoice);

module.exports = router;

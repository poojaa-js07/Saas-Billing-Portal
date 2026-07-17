const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { scopeToCompany } = require('../middleware/tenant');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const router = express.Router();

router.use(protect, scopeToCompany);

router.route('/')
  .get(authorize('company_admin', 'employee'), getProducts)
  .post(authorize('company_admin'), createProduct);

router.route('/:id')
  .get(authorize('company_admin', 'employee'), getProduct)
  .put(authorize('company_admin'), updateProduct)
  .delete(authorize('company_admin'), deleteProduct);

module.exports = router;

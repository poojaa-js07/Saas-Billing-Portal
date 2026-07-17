const Company = require('../models/Company');

// Atomically increments and returns the next invoice number for a company,
// e.g. INV-0001, INV-0002 ...
const getNextInvoiceNumber = async (companyId) => {
  const company = await Company.findByIdAndUpdate(
    companyId,
    { $inc: { invoiceCounter: 1 } },
    { new: true }
  );
  const padded = String(company.invoiceCounter).padStart(4, '0');
  return `${company.invoicePrefix}-${padded}`;
};

module.exports = { getNextInvoiceNumber };

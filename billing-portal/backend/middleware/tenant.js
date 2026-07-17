// Attaches req.companyId based on the logged-in user, and blocks super_admin
// from accidentally hitting tenant-scoped routes without an explicit company context.
// Every controller MUST filter queries by req.companyId - this middleware only
// resolves and validates it; it does not run queries itself.
const scopeToCompany = (req, res, next) => {
  if (req.user.role === 'super_admin') {
    // Super admin can pass ?companyId= to inspect a specific tenant (e.g. support/audit),
    // otherwise falls through to cross-company routes which must NOT use this middleware.
    if (!req.query.companyId) {
      return res.status(400).json({
        success: false,
        message: 'companyId query param is required for super_admin on tenant-scoped routes',
      });
    }
    req.companyId = req.query.companyId;
    return next();
  }

  if (!req.user.companyId) {
    return res.status(403).json({ success: false, message: 'User is not attached to a company' });
  }

  req.companyId = req.user.companyId.toString();
  next();
};

module.exports = { scopeToCompany };

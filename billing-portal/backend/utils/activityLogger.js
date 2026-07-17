const ActivityLog = require('../models/ActivityLog');

const logActivity = async (req, action, entityType, entityId, description) => {
  try {
    await ActivityLog.create({
      companyId: req.companyId || req.user?.companyId,
      userId: req.user?._id,
      action,
      entityType,
      entityId,
      description,
      ipAddress: req.ip,
    });
  } catch (err) {
    console.error('Activity log failed:', err.message);
  }
};

module.exports = { logActivity };

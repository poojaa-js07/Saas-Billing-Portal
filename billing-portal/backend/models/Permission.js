const mongoose = require('mongoose');

// Static role -> permission map (roles are fixed enums on User, this collection
// exists for auditability / future custom-role support without a rewrite).
const permissionSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['super_admin', 'company_admin', 'employee', 'customer'],
      required: true,
      unique: true,
    },
    permissions: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Permission', permissionSchema);

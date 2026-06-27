import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['LOGIN', 'REGISTER', 'LOGOUT', 'PROFILE_UPDATE', 'ONBOARDING_COMPLETE',
           'TRIAGE_ANALYZE', 'TRIAGE_FOLLOWUP', 'REPORT_VIEW', 'TOKEN_REFRESH',
           'EMERGENCY_TRIGGER', 'EMERGENCY_CONTACTS_UPDATE', 'PASSWORD_CHANGE'],
    index: true,
  },
  resource: {
    type: String, // e.g. '/api/auth/login', '/api/triage/analyze'
    default: null,
  },
  details: {
    type: mongoose.Schema.Types.Mixed, // Flexible metadata
    default: null,
  },
  ip: {
    type: String,
    default: null,
  },
  userAgent: {
    type: String,
    default: null,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Auto-expire audit logs after 90 days
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

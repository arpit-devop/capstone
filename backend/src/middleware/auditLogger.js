import { AuditLog } from '../models/AuditLog.js';

/**
 * Log an audit event.
 * Call this directly in controllers where you need fine-grained control.
 *
 * @param {Object} options
 * @param {string} options.userId - The user performing the action (null for anonymous)
 * @param {string} options.action - Action type (e.g. 'LOGIN', 'TRIAGE_ANALYZE')
 * @param {string} options.resource - The API endpoint (e.g. '/api/auth/login')
 * @param {Object} options.details - Additional context metadata
 * @param {Object} options.req - Express request object (for IP and userAgent)
 */
export async function logAudit({ userId = null, action, resource = null, details = null, req = null }) {
  try {
    await AuditLog.create({
      userId,
      action,
      resource,
      details,
      ip: req?.ip || req?.connection?.remoteAddress || null,
      userAgent: req?.get?.('user-agent') || null,
    });
  } catch (err) {
    // Audit logging should never break the request flow
    console.error('Audit log error:', err.message);
  }
}

/**
 * Express middleware that automatically logs requests to audited routes.
 * Attach to specific routes where you want automatic logging.
 *
 * Usage: router.post('/login', auditMiddleware('LOGIN'), login);
 */
export function auditMiddleware(action) {
  return (req, res, next) => {
    // Log after the response is sent (so we have the status code)
    const originalEnd = res.end;
    res.end = function (...args) {
      logAudit({
        userId: req.user?._id || req.user?.id || null,
        action,
        resource: req.originalUrl,
        details: {
          method: req.method,
          statusCode: res.statusCode,
        },
        req,
      });
      originalEnd.apply(res, args);
    };
    next();
  };
}

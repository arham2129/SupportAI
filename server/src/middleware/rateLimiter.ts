import rateLimit from 'express-rate-limit';
import { RATE_LIMITS } from '../../../packages/shared/constants';

/** Global rate limit: 100 req/min per IP */
export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: RATE_LIMITS.GLOBAL_PER_IP,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests', code: 'RATE_LIMITED' },
});

/** Widget message rate limit: 20 req/min per visitorId */
export const widgetMessageRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: RATE_LIMITS.WIDGET_MESSAGE_PER_VISITOR,
  keyGenerator: (req) => req.body?.visitorId || req.ip || 'unknown',
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Message rate limit exceeded', code: 'RATE_LIMITED' },
});

/** Document upload rate limit: 10 req/min per workspace */
export const documentUploadRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: RATE_LIMITS.DOCUMENT_UPLOAD_PER_WORKSPACE,
  keyGenerator: (req) => req.params.id || req.ip || 'unknown',
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Upload rate limit exceeded', code: 'RATE_LIMITED' },
});

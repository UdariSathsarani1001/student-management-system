import rateLimit from 'express-rate-limit';

/**
 * Strict limiter for authentication endpoints — prevents brute-force attacks.
 * Allows 10 failed attempts per IP per 15 minutes.
 *
 * We use the default key generator which reads req.ip (populated by Express
 * from X-Forwarded-For when trust proxy is enabled). We deliberately avoid
 * parsing the raw `Forwarded` header because Vercel injects non-RFC fields
 * (sig=, exp=) that cause forwarded-parse to throw.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skipSuccessfulRequests: true,
});

/**
 * General API limiter — applies to all /api routes.
 * 300 requests per IP per minute.
 */
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

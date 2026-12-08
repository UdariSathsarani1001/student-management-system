import rateLimit from 'express-rate-limit';

/**
 * Strict limiter for authentication endpoints — prevents brute-force attacks.
 * Allows 10 attempts per IP per 15 minutes.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skipSuccessfulRequests: true, // only count failed attempts
});

/**
 * General API limiter — applies to all routes.
 * Allows 300 requests per IP per minute.
 */
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

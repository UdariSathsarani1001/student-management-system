
import type { Request } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import parseForwarded from 'forwarded-parse';

const clientIpKeyGenerator = (req: Request): string => {
  let ip = req.ip || '127.0.0.1';

  try {
    const forwardedHeader = req.headers.forwarded;

    if (forwardedHeader) {
      const forwards = parseForwarded(forwardedHeader);

      const client = forwards[0];

      if (client?.for && !client.for.startsWith('_')) {
        ip = client.for;
      }
    }
  } catch (error) {
    console.error('Forwarded header parsing failed:', error);
  }

  return ipKeyGenerator(ip);
};

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientIpKeyGenerator,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  skipSuccessfulRequests: true,
});

export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientIpKeyGenerator,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});

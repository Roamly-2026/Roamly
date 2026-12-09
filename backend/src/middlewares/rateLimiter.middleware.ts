import rateLimit, { ipKeyGenerator, RateLimitRequestHandler } from 'express-rate-limit';
import { Request } from 'express';

// every route gets its own limiter instance with its own counter
export const createOtpLimiter = (): RateLimitRequestHandler =>
  rateLimit({
    // 15 minutes
    windowMs: 15 * 60 * 1000,
    // maximum attempts at a time
    max: 5,

    // we are blocking based on email address, so an attacker couldn't get trough with vpns
    keyGenerator: (req: Request): string => {
      if (req.body && req.body.email) {
        return req.body.email.toLowerCase();
      }

      // if somehow there is no email address in the body we use ip address
      return req.ip ? ipKeyGenerator(req.ip) : 'unknown_ip';
    },

    message: {
      status: 'error',
      message: 'Too many verification attempts! Please try again in 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  keyGenerator: (req: Request): string => {
    return req.ip ? ipKeyGenerator(req.ip) : 'unknown_ip';
  },
  message: {
    status: 'error',
    message: 'Too many token refresh attempts! Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

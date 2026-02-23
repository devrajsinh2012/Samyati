import rateLimit from "express-rate-limit";
import { AppError } from "./errorHandler.js";

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(new AppError(message, 429, "RATE_LIMIT_EXCEEDED"));
    },
  });

// General API limiter
export const apiLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  100,
  "Too many requests from this IP. Please try again after 15 minutes."
);

// Strict limiter for auth routes (brute-force protection)
export const authLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many login attempts from this IP. Please try again after 15 minutes."
);

// Chat limiter — prevent AI API abuse
export const chatLimiter = createLimiter(
  60 * 1000, // 1 minute
  20,
  "Too many chat messages. Please slow down."
);

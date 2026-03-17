import rateLimit from 'express-rate-limit';
import { APIResponse } from '../utils/response';

export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Reasonable limit for dev
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        APIResponse.error(res, 'Too many requests from this IP, please try again after 15 minutes', 429);
    }
});

export const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // Increased slightly from 10 to allow some slack during testing
    message: 'Too many login attempts, please try again after an hour',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        APIResponse.error(res, 'Too many login attempts, please try again after an hour', 429);
    }
});

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../core/logger';

export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    logger.error(err, 'Unhandled error');

    // Zod Validation Error
    if (err instanceof ZodError || err.name === 'ZodError') {
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.errors || err,
        });
        return;
    }

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: Object.values(err.errors).map((e: any) => ({
                path: e.path,
                message: e.message
            })),
        });
        return;
    }

    // Mongoose Cast Error (e.g. invalid ObjectId)
    if (err.name === 'CastError') {
        res.status(400).json({
            success: false,
            message: `Invalid ${err.path}: ${err.value}`,
        });
        return;
    }

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message,
    });
};

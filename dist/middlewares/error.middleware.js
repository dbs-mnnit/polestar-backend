"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const logger_1 = require("../core/logger");
const errorHandler = (err, req, res, next) => {
    logger_1.logger.error(err, 'Unhandled error');
    // @ts-ignore
    if (err instanceof zod_1.ZodError || err.name === 'ZodError') {
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.errors || err,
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
exports.errorHandler = errorHandler;

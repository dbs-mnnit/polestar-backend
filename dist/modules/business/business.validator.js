"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBusinessSchema = exports.createBusinessSchema = void 0;
const zod_1 = require("zod");
exports.createBusinessSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
        category: zod_1.z.string().optional(),
        email: zod_1.z.string().email('Invalid email address'),
        phone: zod_1.z.string().optional(),
        country: zod_1.z.string().optional(),
        address: zod_1.z.string().optional(),
        website: zod_1.z.string().url('Invalid URL').optional().or(zod_1.z.literal('')),
        logoUrl: zod_1.z.string().url('Invalid URL').optional().or(zod_1.z.literal('')),
    }),
});
exports.updateBusinessSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Name must be at least 2 characters').optional(),
        category: zod_1.z.string().optional(),
        email: zod_1.z.string().email('Invalid email address').optional(),
        phone: zod_1.z.string().optional(),
        country: zod_1.z.string().optional(),
        address: zod_1.z.string().optional(),
        website: zod_1.z.string().url('Invalid URL').optional().or(zod_1.z.literal('')),
        logoUrl: zod_1.z.string().url('Invalid URL').optional().or(zod_1.z.literal('')),
    }),
});

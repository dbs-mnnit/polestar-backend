"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCustomerSchema = exports.createCustomerSchema = void 0;
const zod_1 = require("zod");
exports.createCustomerSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().optional(),
        phone: zod_1.z.string().optional(),
        countryCode: zod_1.z.string().optional(),
        email: zod_1.z.string().email('Invalid email address').optional(),
        gender: zod_1.z.string().optional(),
    }).refine((data) => data.email || data.phone, {
        message: 'Either email or phone is required',
        path: ['email'],
    }),
});
exports.updateCustomerSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().optional(),
        phone: zod_1.z.string().optional(),
        countryCode: zod_1.z.string().optional(),
        email: zod_1.z.string().email('Invalid email address').optional(),
        gender: zod_1.z.string().optional(),
    }),
});

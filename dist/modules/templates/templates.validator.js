"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTemplateSchema = exports.createTemplateSchema = void 0;
const zod_1 = require("zod");
exports.createTemplateSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
        content: zod_1.z.string().min(1, 'Content is required'),
        category: zod_1.z.string().min(1, 'Category is required'),
        type: zod_1.z.enum(['email', 'sms', 'whatsapp']),
    }),
});
exports.updateTemplateSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2).optional(),
        content: zod_1.z.string().min(1).optional(),
        category: zod_1.z.string().min(1).optional(),
        type: zod_1.z.enum(['email', 'sms', 'whatsapp']).optional(),
    }),
});

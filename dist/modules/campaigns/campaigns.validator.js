"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCampaignSchema = void 0;
const zod_1 = require("zod");
exports.createCampaignSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(1, 'Campaign name is required'),
        channel: zod_1.z.enum(['email', 'sms', 'whatsapp']),
        designId: zod_1.z.string().optional(),
        scheduledAt: zod_1.z.string().datetime().optional(), // ISO 8601 string
    }),
});

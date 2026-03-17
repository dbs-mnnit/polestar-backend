"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upgradeSubscriptionSchema = void 0;
const zod_1 = require("zod");
exports.upgradeSubscriptionSchema = zod_1.z.object({
    body: zod_1.z.object({
        plan: zod_1.z.enum(['starter', 'pro', 'enterprise']),
    }),
});

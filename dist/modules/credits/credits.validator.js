"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.purchaseCreditsSchema = void 0;
const zod_1 = require("zod");
exports.purchaseCreditsSchema = zod_1.z.object({
    body: zod_1.z.object({
        amount: zod_1.z.number().int().positive('Amount must be a positive integer'),
    }),
});

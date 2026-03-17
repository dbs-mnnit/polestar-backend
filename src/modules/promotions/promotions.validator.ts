import { z } from 'zod';

export const createCouponSchema = z.object({
    body: z.object({
        code: z.string().min(3).max(20),
        type: z.enum(['percentage', 'fixed']),
        value: z.number().positive(),
        minOrderValue: z.number().optional(),
        maxDiscount: z.number().optional(),
        applicability: z.enum(['all', 'specific_products', 'specific_categories']).default('all'),
        applicableProducts: z.array(z.string()).optional(),
        applicableCategories: z.array(z.string()).optional(),
        usageLimit: z.number().optional(),
        usagePerCustomer: z.number().default(1),
        validFrom: z.string().datetime(),
        validTo: z.string().datetime(),
    }),
});

export const applyCouponSchema = z.object({
    body: z.object({
        code: z.string(),
        subTotal: z.number().positive(),
        items: z.array(z.any()),
        customerId: z.string().optional(),
    }),
});

import { z } from 'zod';

export const openSessionSchema = z.object({
    body: z.object({
        openingBalance: z.number().nonnegative('Opening balance must be zero or more'),
    }),
});

export const closeSessionSchema = z.object({
    body: z.object({
        cashActual: z.number().nonnegative('Actual cash must be zero or more'),
        mismatchReason: z.string().optional(),
    }),
});

export const processSaleSchema = z.object({
    body: z.object({
        sessionId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Session ID'),
        orderData: z.object({
            customerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Customer ID').optional(),
            items: z.array(z.object({
                productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Product ID'),
                name: z.string(),
                quantity: z.number().positive(),
                price: z.number().nonnegative(),
            })).min(1, 'At least one item is required'),
            totalAmount: z.number().nonnegative(),
            customerDetails: z.object({
                name: z.string(),
                email: z.string(),
                phone: z.string(),
            }),
        }),
    }),
});

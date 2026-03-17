import { z } from 'zod';

export const createLeadSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name is required'),
        phone: z.string().min(1, 'Phone number is required'),
        email: z.string().email().optional(),
        source: z.enum(['whatsapp', 'walk-in', 'website', 'other']).optional(),
        notes: z.string().optional(),
    }),
});

export const createQuoteSchema = z.object({
    body: z.object({
        items: z.array(z.object({
            productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Product ID'),
            name: z.string(),
            quantity: z.number().positive(),
            price: z.number().nonnegative(),
        })).min(1, 'At least one item is required'),
        totalAmount: z.number().nonnegative(),
        validUntil: z.string().optional().transform((str) => str ? new Date(str) : undefined),
        notes: z.string().optional(),
    }),
});

import { z } from 'zod';

export const createCustomerSchema = z.object({
    body: z.object({
        name: z.string().optional(),
        phone: z.string().optional(),
        countryCode: z.string().optional(),
        email: z.string().email('Invalid email address').optional(),
        gender: z.string().optional(),
    }).refine((data) => data.email || data.phone, {
        message: 'Either email or phone is required',
        path: ['email'],
    }),
});

export const updateCustomerSchema = z.object({
    body: z.object({
        name: z.string().optional(),
        phone: z.string().optional(),
        countryCode: z.string().optional(),
        email: z.string().email('Invalid email address').optional(),
        gender: z.string().optional(),
    }),
});

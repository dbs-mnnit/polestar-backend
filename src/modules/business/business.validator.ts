import { z } from 'zod';

export const createBusinessSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        category: z.string().optional(),
        email: z.string().email('Invalid email address'),
        phone: z.string().optional(),
        country: z.string().optional(),
        address: z.string().optional(),
        website: z.string().url('Invalid URL').optional().or(z.literal('')),
        logoUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
    }),
});

export const updateBusinessSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters').optional(),
        category: z.string().optional(),
        email: z.string().email('Invalid email address').optional(),
        phone: z.string().optional(),
        country: z.string().optional(),
        address: z.string().optional(),
        website: z.string().url('Invalid URL').optional().or(z.literal('')),
        logoUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
    }),
});

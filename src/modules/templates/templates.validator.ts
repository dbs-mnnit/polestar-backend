import { z } from 'zod';

export const createTemplateSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        content: z.string().min(1, 'Content is required'),
        category: z.string().min(1, 'Category is required'),
        type: z.enum(['email', 'sms', 'whatsapp']),
    }),
});

export const updateTemplateSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        content: z.string().min(1).optional(),
        category: z.string().min(1).optional(),
        type: z.enum(['email', 'sms', 'whatsapp']).optional(),
    }),
});

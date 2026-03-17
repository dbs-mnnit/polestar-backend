import { z } from 'zod';

export const createReceivableSchema = z.object({
    body: z.object({
        customerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Customer ID'),
        invoiceNumber: z.string().min(1, 'Invoice number is required'),
        amount: z.number().positive('Amount must be positive'),
        dueDate: z.string().transform((str) => new Date(str)),
        currency: z.string().optional(),
        promisedDate: z.string().optional().transform((str) => str ? new Date(str) : undefined),
        notes: z.array(z.string()).optional(),
    }),
});

export const recordPaymentSchema = z.object({
    body: z.object({
        amount: z.number().positive('Payment amount must be positive'),
    }),
});

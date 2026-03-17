import { z } from 'zod';

export const purchaseCreditsSchema = z.object({
    body: z.object({
        amount: z.number().int().positive('Amount must be a positive integer'),
    }),
});

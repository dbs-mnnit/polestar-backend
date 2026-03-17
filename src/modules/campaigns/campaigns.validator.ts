import { z } from 'zod';

export const createCampaignSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Campaign name is required'),
        channel: z.enum(['email', 'sms', 'whatsapp']),
        designId: z.string().optional(),
        scheduledAt: z.string().datetime().optional(), // ISO 8601 string
    }),
});

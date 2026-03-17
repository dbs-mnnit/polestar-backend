import { z } from 'zod';

export const createAppointmentSchema = z.object({
    body: z.object({
        customerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Customer ID'),
        serviceType: z.string().min(1, 'Service type is required'),
        scheduledAt: z.string().transform(str => new Date(str)),
        notes: z.string().optional(),
    }),
});

export const updateJobCardSchema = z.object({
    body: z.object({
        stage: z.enum(['received', 'diagnosis', 'work-in-progress', 'qa', 'ready']),
    }),
});

import { z } from 'zod';

export const onboardingStepSchema = z.object({
    step: z.enum(['VERIFY', 'PROFILE', 'KYC']),
    data: z.record(z.string(), z.any())
});

export const completeProfileSchema = z.object({
    businessName: z.string().min(2),
    industry: z.string().min(2),
    address: z.object({
        street: z.string(),
        city: z.string(),
        state: z.string(),
        zipCode: z.string()
    })
});

export const businessKycSchema = z.object({
    gstin: z.string().length(15).optional(),
    pan: z.string().length(10),
    udyamNumber: z.string().optional()
});

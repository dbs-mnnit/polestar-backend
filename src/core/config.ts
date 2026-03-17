import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('3000'),
    MONGO_URI: z.string(),
    JWT_SECRET: z.string(),
    REDIS_URL: z.string(),
    AWS_S3_BUCKET: z.string().optional(),
    AWS_ACCESS_KEY: z.string().optional(),
    AWS_SECRET_KEY: z.string().optional(),
    EMAIL_PROVIDER: z.enum(['nodemailer', 'sendgrid', 'aws']).default('nodemailer'),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.string().optional(),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),

    SMS_PROVIDER: z.enum(['twilio', 'messagebird', 'aws']).default('twilio'),
    WHATSAPP_PROVIDER: z.enum(['twilio', 'meta']).default('twilio'),
    TWILIO_ACCOUNT_SID: z.string().optional(),
    TWILIO_AUTH_TOKEN: z.string().optional(),
    TWILIO_PHONE_NUMBER: z.string().optional(),
    TWILIO_WHATSAPP_NUMBER: z.string().optional(),
    GEMINI_API_KEY: z.string(),
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    STRIPE_SECRET_KEY: z.string().optional(),
    FRONTEND_URL: z.string().optional(),
    GOOGLE_CLIENT_ID: z.string().optional(),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
    console.error('❌ Invalid environment variables:\n', _env.error.format());
    process.exit(1);
}

export const config = _env.data;

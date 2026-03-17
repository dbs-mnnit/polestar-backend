"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    PORT: zod_1.z.string().default('3000'),
    MONGO_URI: zod_1.z.string(),
    JWT_SECRET: zod_1.z.string(),
    REDIS_URL: zod_1.z.string(),
    AWS_S3_BUCKET: zod_1.z.string().optional(),
    AWS_ACCESS_KEY: zod_1.z.string().optional(),
    AWS_SECRET_KEY: zod_1.z.string().optional(),
    EMAIL_PROVIDER: zod_1.z.enum(['nodemailer', 'sendgrid', 'aws']).default('nodemailer'),
    SMTP_HOST: zod_1.z.string().optional(),
    SMTP_PORT: zod_1.z.string().optional(),
    SMTP_USER: zod_1.z.string().optional(),
    SMTP_PASS: zod_1.z.string().optional(),
    SMS_PROVIDER: zod_1.z.enum(['twilio', 'messagebird', 'aws']).default('twilio'),
    WHATSAPP_PROVIDER: zod_1.z.enum(['twilio', 'meta']).default('twilio'),
    TWILIO_ACCOUNT_SID: zod_1.z.string().optional(),
    TWILIO_AUTH_TOKEN: zod_1.z.string().optional(),
    TWILIO_PHONE_NUMBER: zod_1.z.string().optional(),
    TWILIO_WHATSAPP_NUMBER: zod_1.z.string().optional(),
    GEMINI_API_KEY: zod_1.z.string(),
    RAZORPAY_KEY_ID: zod_1.z.string().optional(),
    RAZORPAY_KEY_SECRET: zod_1.z.string().optional(),
    STRIPE_SECRET_KEY: zod_1.z.string().optional(),
    FRONTEND_URL: zod_1.z.string().optional(),
});
const _env = envSchema.safeParse(process.env);
if (!_env.success) {
    console.error('❌ Invalid environment variables:\n', _env.error.format());
    process.exit(1);
}
exports.config = _env.data;

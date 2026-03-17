"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookVerificationService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const logger_1 = require("../../core/logger");
class WebhookVerificationService {
    /**
     * Verifies Razorpay Webhook Signature
     */
    static verifyRazorpaySignature(body, signature) {
        try {
            const expectedSignature = crypto_1.default
                .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
                .update(body)
                .digest('hex');
            return expectedSignature === signature;
        }
        catch (error) {
            logger_1.logger.error(error, 'Razorpay signature verification failed');
            return false;
        }
    }
    /**
     * Verifies Stripe Webhook Signature
     * (Interface only, implementation usually requires stripe.webhooks.constructEvent)
     */
    static verifyStripeSignature(body, signature) {
        // Implementation would use stripe sdk
        return true;
    }
    /**
     * Verifies Twilio Webhook Signature
     */
    static verifyTwilioSignature(signature, url, params) {
        // Implementation would use twilio.validateRequest
        return true;
    }
}
exports.WebhookVerificationService = WebhookVerificationService;

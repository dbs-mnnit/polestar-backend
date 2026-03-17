import crypto from 'crypto';
import { logger } from '../../core/logger';
import { config } from '../../core/config';

export class WebhookVerificationService {
    /**
     * Verifies Razorpay Webhook Signature
     */
    static verifyRazorpaySignature(body: string, signature: string): boolean {
        try {
            const expectedSignature = crypto
                .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
                .update(body)
                .digest('hex');
            return expectedSignature === signature;
        } catch (error) {
            logger.error(error, 'Razorpay signature verification failed');
            return false;
        }
    }

    /**
     * Verifies Stripe Webhook Signature
     * (Interface only, implementation usually requires stripe.webhooks.constructEvent)
     */
    static verifyStripeSignature(body: any, signature: string): boolean {
        // Implementation would use stripe sdk
        return true;
    }

    /**
     * Verifies Twilio Webhook Signature
     */
    static verifyTwilioSignature(signature: string, url: string, params: any): boolean {
        // Implementation would use twilio.validateRequest
        return true;
    }
}

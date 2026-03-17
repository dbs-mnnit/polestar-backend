import { Billing, IBilling } from './billing.model';
import { CreditsService } from '../credits/credits.service';

export class BillingService {
    static async createInvoice(businessId: string, data: Partial<IBilling>) {
        return await Billing.create({ ...data, businessId });
    }

    static async getInvoices(businessId: string) {
        return await Billing.find({ businessId }).sort({ createdAt: -1 });
    }

    static async updatePaymentStatus(transactionId: string, status: 'paid' | 'failed') {
        const billing = await Billing.findOneAndUpdate(
            { transactionId },
            { status },
            { new: true }
        );

        if (billing && status === 'paid' && billing.type === 'credits') {
            // Add credits to wallet
            // Assuming amount maps to credits for now or metadata stores credit count
            const creditAmount = billing.amount * 100; // Example: $1 = 100 credits
            await CreditsService.addCredits(billing.businessId.toString(), creditAmount);
        }

        return billing;
    }
}

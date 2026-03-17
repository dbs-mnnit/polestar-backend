"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const billing_model_1 = require("./billing.model");
const credits_service_1 = require("../credits/credits.service");
class BillingService {
    static async createInvoice(businessId, data) {
        return await billing_model_1.Billing.create({ ...data, businessId });
    }
    static async getInvoices(businessId) {
        return await billing_model_1.Billing.find({ businessId }).sort({ createdAt: -1 });
    }
    static async updatePaymentStatus(transactionId, status) {
        const billing = await billing_model_1.Billing.findOneAndUpdate({ transactionId }, { status }, { new: true });
        if (billing && status === 'paid' && billing.type === 'credits') {
            // Add credits to wallet
            // Assuming amount maps to credits for now or metadata stores credit count
            const creditAmount = billing.amount * 100; // Example: $1 = 100 credits
            await credits_service_1.CreditsService.addCredits(billing.businessId.toString(), creditAmount);
        }
        return billing;
    }
}
exports.BillingService = BillingService;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const subscriptions_model_1 = require("./subscriptions.model");
class SubscriptionsService {
    static async getSubscription(businessId) {
        let subscription = await subscriptions_model_1.Subscription.findOne({ businessId });
        if (!subscription) {
            subscription = await subscriptions_model_1.Subscription.create({ businessId, plan: 'free' });
        }
        return subscription;
    }
    static async upgradeSubscription(businessId, plan) {
        const subscription = await this.getSubscription(businessId);
        // Logic for payment gateway validation would exist here
        subscription.plan = plan;
        subscription.status = 'active';
        // 30 days expiration mapping
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        subscription.expiresAt = expiresAt;
        await subscription.save();
        return subscription;
    }
    static async cancelSubscription(businessId) {
        const subscription = await this.getSubscription(businessId);
        // Graceful cancellation lifecycle mapping
        subscription.status = 'canceled';
        await subscription.save();
        return subscription;
    }
}
exports.SubscriptionsService = SubscriptionsService;

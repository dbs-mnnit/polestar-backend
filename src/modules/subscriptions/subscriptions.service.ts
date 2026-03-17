import { Subscription } from './subscriptions.model';

export class SubscriptionsService {
    static async getSubscription(businessId: string) {
        let subscription = await Subscription.findOne({ businessId });
        if (!subscription) {
            subscription = await Subscription.create({ businessId, plan: 'free' });
        }
        return subscription;
    }

    static async upgradeSubscription(businessId: string, plan: 'starter' | 'pro' | 'enterprise') {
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

    static async cancelSubscription(businessId: string) {
        const subscription = await this.getSubscription(businessId);

        // Graceful cancellation lifecycle mapping
        subscription.status = 'canceled';
        await subscription.save();

        return subscription;
    }
}

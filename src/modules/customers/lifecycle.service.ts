import { Customer } from '../customers/customers.model';
import { AIService } from '../ai/ai.service';
import { Queue } from 'bullmq';
import { redisConnection as redis } from '../../core/queue';
import { logger } from '../../core/logger';

export class LifecycleService {
    private static messageQueue = new Queue('message-sender', { connection: redis as any });

    static async processDailyEvents() {
        try {
            const today = new Date();
            const month = today.getMonth() + 1;
            const day = today.getDate();

            // Find birthdays today
            const birthdays = await Customer.find({
                $expr: {
                    $and: [
                        { $eq: [{ $month: '$birthday' }, month] },
                        { $eq: [{ $dayOfMonth: '$birthday' }, day] }
                    ]
                }
            });

            for (const customer of birthdays) {
                await this.triggerEngagement(customer, 'BIRTHDAY');
            }

            // Find anniversaries today
            const anniversaries = await Customer.find({
                $expr: {
                    $and: [
                        { $eq: [{ $month: '$anniversary' }, month] },
                        { $eq: [{ $dayOfMonth: '$anniversary' }, day] }
                    ]
                }
            });

            for (const customer of anniversaries) {
                await this.triggerEngagement(customer, 'ANNIVERSARY');
            }

            // Win-back logic: Customers who haven't ordered in 60 days
            const sixtyDaysAgo = new Date();
            sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

            const idleCustomers = await Customer.find({
                lastPurchaseDate: { $lt: sixtyDaysAgo, $gt: new Date(sixtyDaysAgo.getTime() - 24 * 60 * 60 * 1000) }
            });

            for (const customer of idleCustomers) {
                await this.triggerEngagement(customer, 'WIN_BACK');
            }

        } catch (error) {
            logger.error(error, 'Lifecycle event processing failed');
        }
    }

    private static async triggerEngagement(customer: any, type: string) {
        logger.info(`✨ Triggering ${type} engagement for ${customer.phone}`);

        const prompt = `Create a short, friendly ${type} message for a customer named ${customer.name || 'valued customer'}. include a 10% discount code "PS-SPECIAL".`;
        const message = await AIService.generateCopy('sms', prompt, "PoleStar Merchant"); // Using a generic context string

        // Add to message-sender queue
        await this.messageQueue.add('send-lifecycle-msg', {
            to: customer.phone,
            message,
            channel: 'sms',
            businessId: customer.businessId
        });
    }
}

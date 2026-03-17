"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LifecycleService = void 0;
const customers_model_1 = require("../customers/customers.model");
const ai_service_1 = require("../ai/ai.service");
const bullmq_1 = require("bullmq");
const queue_1 = require("../../core/queue");
const logger_1 = require("../../core/logger");
class LifecycleService {
    static messageQueue = new bullmq_1.Queue('message-sender', { connection: queue_1.redisConnection });
    static async processDailyEvents() {
        try {
            const today = new Date();
            const month = today.getMonth() + 1;
            const day = today.getDate();
            // Find birthdays today
            const birthdays = await customers_model_1.Customer.find({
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
            const anniversaries = await customers_model_1.Customer.find({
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
            const idleCustomers = await customers_model_1.Customer.find({
                lastPurchaseDate: { $lt: sixtyDaysAgo, $gt: new Date(sixtyDaysAgo.getTime() - 24 * 60 * 60 * 1000) }
            });
            for (const customer of idleCustomers) {
                await this.triggerEngagement(customer, 'WIN_BACK');
            }
        }
        catch (error) {
            logger_1.logger.error(error, 'Lifecycle event processing failed');
        }
    }
    static async triggerEngagement(customer, type) {
        logger_1.logger.info(`✨ Triggering ${type} engagement for ${customer.phone}`);
        const prompt = `Create a short, friendly ${type} message for a customer named ${customer.name || 'valued customer'}. include a 10% discount code "PS-SPECIAL".`;
        const message = await ai_service_1.AIService.generateCopy('sms', prompt, "PoleStar Merchant"); // Using a generic context string
        // Add to message-sender queue
        await this.messageQueue.add('send-lifecycle-msg', {
            to: customer.phone,
            message,
            channel: 'sms',
            businessId: customer.businessId
        });
    }
}
exports.LifecycleService = LifecycleService;

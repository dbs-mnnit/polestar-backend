"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhooksService = void 0;
const queue_1 = require("../../core/queue");
const logger_1 = require("../../core/logger");
class WebhooksService {
    static async handleTwilioEvent(payload, signature) {
        // Logic for Twilio signature validation would go here using Twilio helper
        logger_1.logger.info({ payload }, 'Received Twilio Webhook Event');
        const { MessageStatus, MessageSid } = payload;
        // Map Twilio status to internal analytics status
        const statusMap = {
            'delivered': 'delivered',
            'failed': 'failed',
            'undelivered': 'failed',
            'read': 'opened' // For WhatsApp
        };
        const internalStatus = statusMap[MessageStatus];
        if (internalStatus) {
            // Find campaignId from MessageSid (would need a mapping table or metadata lookup)
            // For now, assuming we have a way to resolve this
            logger_1.logger.info(`Processing status ${internalStatus} for SID ${MessageSid}`);
            // await analyticsQueue.add('updateAnalytics', { messageSid: MessageSid, status: internalStatus });
        }
    }
    static async handleSendGridEvent(events) {
        for (const event of events) {
            logger_1.logger.info({ event }, 'Received SendGrid Webhook Event');
            const { event: sgStatus, sg_message_id, campaign_id } = event;
            const statusMap = {
                'delivered': 'delivered',
                'open': 'opened',
                'click': 'clicked',
                'bounce': 'failed',
                'dropped': 'failed'
            };
            const internalStatus = statusMap[sgStatus];
            if (internalStatus && campaign_id) {
                await queue_1.analyticsQueue.add('updateAnalytics', {
                    campaignId: campaign_id,
                    status: internalStatus
                });
            }
        }
    }
}
exports.WebhooksService = WebhooksService;

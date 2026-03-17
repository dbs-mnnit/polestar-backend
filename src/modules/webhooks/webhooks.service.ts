import { analyticsQueue } from '../../core/queue';
import { logger } from '../../core/logger';

export class WebhooksService {
    static async handleTwilioEvent(payload: any, signature: string) {
        // Logic for Twilio signature validation would go here using Twilio helper
        logger.info({ payload }, 'Received Twilio Webhook Event');

        const { MessageStatus, MessageSid } = payload;

        // Map Twilio status to internal analytics status
        const statusMap: Record<string, string> = {
            'delivered': 'delivered',
            'failed': 'failed',
            'undelivered': 'failed',
            'read': 'opened' // For WhatsApp
        };

        const internalStatus = statusMap[MessageStatus];
        if (internalStatus) {
            // Find campaignId from MessageSid (would need a mapping table or metadata lookup)
            // For now, assuming we have a way to resolve this
            logger.info(`Processing status ${internalStatus} for SID ${MessageSid}`);
            // await analyticsQueue.add('updateAnalytics', { messageSid: MessageSid, status: internalStatus });
        }
    }

    static async handleSendGridEvent(events: any[]) {
        for (const event of events) {
            logger.info({ event }, 'Received SendGrid Webhook Event');
            const { event: sgStatus, sg_message_id, campaign_id } = event;

            const statusMap: Record<string, string> = {
                'delivered': 'delivered',
                'open': 'opened',
                'click': 'clicked',
                'bounce': 'failed',
                'dropped': 'failed'
            };

            const internalStatus = statusMap[sgStatus];
            if (internalStatus && campaign_id) {
                await analyticsQueue.add('updateAnalytics', {
                    campaignId: campaign_id,
                    status: internalStatus
                });
            }
        }
    }
}

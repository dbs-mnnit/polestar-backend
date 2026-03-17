import { Worker } from 'bullmq';
import { redisConnection, analyticsQueue } from '../core/queue';
import { connectDatabase } from '../core/database';
import { logger } from '../core/logger';
import mongoose from 'mongoose';
import { CampaignMessage } from '../modules/campaignMessages/campaignMessages.model';
import { Campaign } from '../modules/campaigns/campaigns.model';
import { Customer } from '../modules/customers/customers.model';
import { Design } from '../modules/designs/designs.model';
import { Template } from '../modules/templates/templates.model';
import { Business } from '../modules/business/business.model';
import { EmailProviderFactory } from '../providers/email.provider';
import { SMSProviderFactory } from '../providers/sms.provider';
import { WhatsAppProviderFactory } from '../providers/whatsapp.provider';
import { TemplateParser } from '../utils/templateParser';

export const runMessageSenderWorker = async () => {
    await connectDatabase();

    const worker = new Worker(
        'messageSendQueue',
        async (job) => {
            const { messageId } = job.data;

            const message = await CampaignMessage.findById(messageId);
            if (!message) throw new Error('Campaign message not found');

            const customer = await Customer.findById(message.customerId);
            const campaign = await Campaign.findById(message.campaignId);

            if (!customer || !campaign) throw new Error('Referenced entity missing');

            let body = campaign.designId || '';

            // If designId is a Mongo ID, try to fetch the design or template
            if (mongoose.isValidObjectId(campaign.designId)) {
                const design = await Design.findById(campaign.designId);
                if (design) {
                    body = design.html;
                } else {
                    const template = await Template.findById(campaign.designId);
                    if (template) {
                        body = template.content;
                    }
                }
            }

            // Parse placeholders
            const parsedBody = TemplateParser.parse(body, {
                customer: customer.toObject(),
                campaign: campaign.toObject(),
                business: (await Business.findOne({ ownerId: campaign.businessId }))?.toObject() || {},
            });

            let isSuccess = false;

            // Real Provider Integrations
            if (message.channel === 'email' && customer.email) {
                const EmailProvider = EmailProviderFactory.getProvider();
                isSuccess = await EmailProvider.sendEmail({
                    to: customer.email,
                    subject: campaign.name,
                    html: parsedBody,
                });
            }

            if (message.channel === 'sms' && customer.phone) {
                const SMSProvider = SMSProviderFactory.getProvider();
                isSuccess = await SMSProvider.sendSMS({
                    to: customer.phone,
                    body: parsedBody,
                });
            }

            if (message.channel === 'whatsapp' && customer.phone) {
                const WhatsAppProvider = WhatsAppProviderFactory.getProvider();
                isSuccess = await WhatsAppProvider.sendWhatsApp({
                    to: customer.phone,
                    body: parsedBody,
                });
            }

            message.status = isSuccess ? 'sent' : 'failed';
            message.sentAt = new Date();
            if (isSuccess) message.providerMessageId = `mock-id-${Date.now()}`;

            await message.save();

            // Push result to analytics queue to deduplicate db hits on hot analytics tracking
            await analyticsQueue.add('processAnalytics', {
                campaignId: message.campaignId,
                status: message.status,
            });

        },
        { connection: redisConnection as any, concurrency: 100 } // High concurrency bound to IO scaling
    );

    worker.on('failed', (job, err) => {
        logger.error(err, `❌ Message Sender failed on job ${job?.id}`);
    });

    logger.info('🚀 Message Sender Worker started');
};

if (require.main === module) {
    runMessageSenderWorker();
}

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runMessageSenderWorker = void 0;
const bullmq_1 = require("bullmq");
const queue_1 = require("../core/queue");
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const mongoose_1 = __importDefault(require("mongoose"));
const campaignMessages_model_1 = require("../modules/campaignMessages/campaignMessages.model");
const campaigns_model_1 = require("../modules/campaigns/campaigns.model");
const customers_model_1 = require("../modules/customers/customers.model");
const designs_model_1 = require("../modules/designs/designs.model");
const templates_model_1 = require("../modules/templates/templates.model");
const business_model_1 = require("../modules/business/business.model");
const email_provider_1 = require("../providers/email.provider");
const sms_provider_1 = require("../providers/sms.provider");
const whatsapp_provider_1 = require("../providers/whatsapp.provider");
const templateParser_1 = require("../utils/templateParser");
const runMessageSenderWorker = async () => {
    await (0, database_1.connectDatabase)();
    const worker = new bullmq_1.Worker('messageSendQueue', async (job) => {
        const { messageId } = job.data;
        const message = await campaignMessages_model_1.CampaignMessage.findById(messageId);
        if (!message)
            throw new Error('Campaign message not found');
        const customer = await customers_model_1.Customer.findById(message.customerId);
        const campaign = await campaigns_model_1.Campaign.findById(message.campaignId);
        if (!customer || !campaign)
            throw new Error('Referenced entity missing');
        let body = campaign.designId || '';
        // If designId is a Mongo ID, try to fetch the design or template
        if (mongoose_1.default.isValidObjectId(campaign.designId)) {
            const design = await designs_model_1.Design.findById(campaign.designId);
            if (design) {
                body = design.html;
            }
            else {
                const template = await templates_model_1.Template.findById(campaign.designId);
                if (template) {
                    body = template.content;
                }
            }
        }
        // Parse placeholders
        const parsedBody = templateParser_1.TemplateParser.parse(body, {
            customer: customer.toObject(),
            campaign: campaign.toObject(),
            business: (await business_model_1.Business.findOne({ ownerId: campaign.businessId }))?.toObject() || {},
        });
        let isSuccess = false;
        // Real Provider Integrations
        if (message.channel === 'email' && customer.email) {
            const EmailProvider = email_provider_1.EmailProviderFactory.getProvider();
            isSuccess = await EmailProvider.sendEmail({
                to: customer.email,
                subject: campaign.name,
                html: parsedBody,
            });
        }
        if (message.channel === 'sms' && customer.phone) {
            const SMSProvider = sms_provider_1.SMSProviderFactory.getProvider();
            isSuccess = await SMSProvider.sendSMS({
                to: customer.phone,
                body: parsedBody,
            });
        }
        if (message.channel === 'whatsapp' && customer.phone) {
            const WhatsAppProvider = whatsapp_provider_1.WhatsAppProviderFactory.getProvider();
            isSuccess = await WhatsAppProvider.sendWhatsApp({
                to: customer.phone,
                body: parsedBody,
            });
        }
        message.status = isSuccess ? 'sent' : 'failed';
        message.sentAt = new Date();
        if (isSuccess)
            message.providerMessageId = `mock-id-${Date.now()}`;
        await message.save();
        // Push result to analytics queue to deduplicate db hits on hot analytics tracking
        await queue_1.analyticsQueue.add('processAnalytics', {
            campaignId: message.campaignId,
            status: message.status,
        });
    }, { connection: queue_1.redisConnection, concurrency: 100 } // High concurrency bound to IO scaling
    );
    worker.on('failed', (job, err) => {
        logger_1.logger.error(err, `❌ Message Sender failed on job ${job?.id}`);
    });
    logger_1.logger.info('🚀 Message Sender Worker started');
};
exports.runMessageSenderWorker = runMessageSenderWorker;
if (require.main === module) {
    (0, exports.runMessageSenderWorker)();
}

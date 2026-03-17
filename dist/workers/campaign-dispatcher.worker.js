"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runDispatcherWorker = void 0;
const bullmq_1 = require("bullmq");
const queue_1 = require("../core/queue");
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const campaigns_model_1 = require("../modules/campaigns/campaigns.model");
const customers_model_1 = require("../modules/customers/customers.model");
const campaignMessages_model_1 = require("../modules/campaignMessages/campaignMessages.model");
const BATCH_SIZE = 500;
const runDispatcherWorker = async () => {
    await (0, database_1.connectDatabase)();
    const worker = new bullmq_1.Worker('campaignDispatchQueue', async (job) => {
        const { campaignId, businessId } = job.data;
        logger_1.logger.info(`🚛 Dispatching campaign: ${campaignId}`);
        const campaign = await campaigns_model_1.Campaign.findById(campaignId);
        if (!campaign)
            throw new Error('Campaign not found');
        // Fetch customers cursor to stream large datasets without memory blowups
        const customerCursor = customers_model_1.Customer.find({ businessId }).lean().cursor();
        let batchCount = 0;
        let buffer = [];
        for await (const customer of customerCursor) {
            buffer.push({
                campaignId: campaign._id,
                businessId: campaign.businessId,
                customerId: customer._id,
                channel: campaign.channel,
                status: 'pending',
            });
            if (buffer.length === BATCH_SIZE) {
                const inserted = await campaignMessages_model_1.CampaignMessage.insertMany(buffer);
                await queue_1.messageSendQueue.addBulk(inserted.map((msg) => ({
                    name: 'sendMessageJob',
                    data: { messageId: msg._id },
                })));
                batchCount++;
                buffer = [];
            }
        }
        // Flush remaining
        if (buffer.length > 0) {
            const inserted = await campaignMessages_model_1.CampaignMessage.insertMany(buffer);
            await queue_1.messageSendQueue.addBulk(inserted.map((msg) => ({
                name: 'sendMessageJob',
                data: { messageId: msg._id },
            })));
            batchCount++;
        }
        logger_1.logger.info(`✅ Campaign ${campaignId} dispatched in ${batchCount} batches`);
        campaign.status = 'completed';
        await campaign.save();
    }, { connection: queue_1.redisConnection, concurrency: 5 });
    worker.on('failed', (job, err) => {
        logger_1.logger.error(err, `❌ Dispatch worker failed on job ${job?.id}`);
    });
    logger_1.logger.info('🚀 Campaign Dispatcher Worker started');
};
exports.runDispatcherWorker = runDispatcherWorker;
if (require.main === module) {
    (0, exports.runDispatcherWorker)();
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAnalyticsWorker = void 0;
const bullmq_1 = require("bullmq");
const queue_1 = require("../core/queue");
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const analytics_model_1 = require("../modules/analytics/analytics.model");
const runAnalyticsWorker = async () => {
    await (0, database_1.connectDatabase)();
    const worker = new bullmq_1.Worker('analyticsQueue', async (job) => {
        const { campaignId, status } = job.data;
        // Map statuses back to integer increments in analytics ledger
        const incrementPayload = {};
        if (status === 'sent')
            incrementPayload.sent = 1;
        if (status === 'failed')
            incrementPayload.failed = 1;
        if (status === 'delivered')
            incrementPayload.delivered = 1;
        if (status === 'opened')
            incrementPayload.opened = 1;
        if (status === 'clicked')
            incrementPayload.clicked = 1;
        if (Object.keys(incrementPayload).length > 0) {
            await analytics_model_1.CampaignAnalytics.updateOne({ campaignId }, { $inc: incrementPayload }, { upsert: true });
        }
    }, { connection: queue_1.redisConnection, concurrency: 50 });
    worker.on('failed', (job, err) => {
        logger_1.logger.error(err, `❌ Analytics Processor failed on job ${job?.id}`);
    });
    logger_1.logger.info('🚀 Analytics Processor Worker started');
};
exports.runAnalyticsWorker = runAnalyticsWorker;
if (require.main === module) {
    (0, exports.runAnalyticsWorker)();
}

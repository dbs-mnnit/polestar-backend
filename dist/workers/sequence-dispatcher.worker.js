"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSequenceWorker = void 0;
const bullmq_1 = require("bullmq");
const queue_1 = require("../core/queue");
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const runSequenceWorker = async () => {
    await (0, database_1.connectDatabase)();
    const worker = new bullmq_1.Worker('campaignDispatchQueue', async (job) => {
        if (job.name === 'dispatchSequenceStep') {
            const { businessId, customerId, designId, channel } = job.data;
            logger_1.logger.info(`Dispatching Sequence Step for Customer ${customerId} via ${channel}`);
            // In a real app, we'd check if customer still exists / is still subscribed
            await queue_1.messageSendQueue.add('sendMessage', {
                businessId,
                customerId,
                designId,
                channel,
            });
        }
    }, { connection: queue_1.redisConnection, concurrency: 10 });
    worker.on('failed', (job, err) => {
        logger_1.logger.error(err, `❌ Sequence Dispatcher failed on job ${job?.id}`);
    });
    logger_1.logger.info('🚀 Sequence Dispatcher Worker started');
};
exports.runSequenceWorker = runSequenceWorker;
if (require.main === module) {
    (0, exports.runSequenceWorker)();
}

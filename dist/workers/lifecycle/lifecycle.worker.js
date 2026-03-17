"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startLifecycleWorker = void 0;
const bullmq_1 = require("bullmq");
const lifecycle_service_1 = require("../../modules/customers/lifecycle.service");
const logger_1 = require("../../core/logger");
const queue_1 = require("../../core/queue");
const startLifecycleWorker = () => {
    const worker = new bullmq_1.Worker('lifecycle-queue', async (job) => {
        if (job.name === 'daily-check') {
            logger_1.logger.info('🚀 Starting daily lifecycle check...');
            await lifecycle_service_1.LifecycleService.processDailyEvents();
            logger_1.logger.info('✅ Daily lifecycle check complete.');
        }
    }, { connection: queue_1.redisConnection });
    worker.on('failed', (job, err) => {
        logger_1.logger.error({ err, job }, 'Lifecycle worker job failed');
    });
    return worker;
};
exports.startLifecycleWorker = startLifecycleWorker;

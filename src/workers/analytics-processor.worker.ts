import { Worker } from 'bullmq';
import { redisConnection } from '../core/queue';
import { connectDatabase } from '../core/database';
import { logger } from '../core/logger';
import { CampaignAnalytics } from '../modules/analytics/analytics.model';

export const runAnalyticsWorker = async () => {
    await connectDatabase();

    const worker = new Worker(
        'analyticsQueue',
        async (job) => {
            const { campaignId, status } = job.data;

            // Map statuses back to integer increments in analytics ledger
            const incrementPayload: Record<string, number> = {};

            if (status === 'sent') incrementPayload.sent = 1;
            if (status === 'failed') incrementPayload.failed = 1;
            if (status === 'delivered') incrementPayload.delivered = 1;
            if (status === 'opened') incrementPayload.opened = 1;
            if (status === 'clicked') incrementPayload.clicked = 1;

            if (Object.keys(incrementPayload).length > 0) {
                await CampaignAnalytics.updateOne(
                    { campaignId },
                    { $inc: incrementPayload },
                    { upsert: true }
                );
            }
        },
        { connection: redisConnection as any, concurrency: 50 }
    );

    worker.on('failed', (job, err) => {
        logger.error(err, `❌ Analytics Processor failed on job ${job?.id}`);
    });

    logger.info('🚀 Analytics Processor Worker started');
};

if (require.main === module) {
    runAnalyticsWorker();
}

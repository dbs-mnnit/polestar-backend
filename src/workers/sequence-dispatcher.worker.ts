import { Worker } from 'bullmq';
import { redisConnection, messageSendQueue } from '../core/queue';
import { connectDatabase } from '../core/database';
import { logger } from '../core/logger';

export const runSequenceWorker = async () => {
    await connectDatabase();

    const worker = new Worker(
        'campaignDispatchQueue',
        async (job) => {
            if (job.name === 'dispatchSequenceStep') {
                const { businessId, customerId, designId, channel } = job.data;

                logger.info(`Dispatching Sequence Step for Customer ${customerId} via ${channel}`);

                // In a real app, we'd check if customer still exists / is still subscribed

                await messageSendQueue.add('sendMessage', {
                    businessId,
                    customerId,
                    designId,
                    channel,
                });
            }
        },
        { connection: redisConnection as any, concurrency: 10 }
    );

    worker.on('failed', (job, err) => {
        logger.error(err, `❌ Sequence Dispatcher failed on job ${job?.id}`);
    });

    logger.info('🚀 Sequence Dispatcher Worker started');
};

if (require.main === module) {
    runSequenceWorker();
}

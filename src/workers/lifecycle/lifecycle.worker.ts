import { Worker, Job } from 'bullmq';
import { LifecycleService } from '../../modules/customers/lifecycle.service';
import { logger } from '../../core/logger';
import { redisConnection as redis } from '../../core/queue';

export const startLifecycleWorker = () => {
    const worker = new Worker(
        'lifecycle-queue',
        async (job: Job) => {
            if (job.name === 'daily-check') {
                logger.info('🚀 Starting daily lifecycle check...');
                await LifecycleService.processDailyEvents();
                logger.info('✅ Daily lifecycle check complete.');
            }
        },
        { connection: redis as any }
    );

    worker.on('failed', (job: any, err: any) => {
        logger.error({ err, job }, 'Lifecycle worker job failed');
    });

    return worker;
};

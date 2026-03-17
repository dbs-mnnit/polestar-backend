import { Queue, DefaultJobOptions } from 'bullmq';
import Redis from 'ioredis';
import { config } from './config';
import { logger } from './logger';

export const redisConnection = new Redis(config.REDIS_URL, {
    maxRetriesPerRequest: null,
});

redisConnection.on('error', (err) => {
    logger.error(err, 'Redis connection error');
});

redisConnection.on('ready', () => {
    logger.info('✅ Redis connection ready');
});

const defaultJobOptions: DefaultJobOptions = {
    attempts: 3,
    backoff: {
        type: 'exponential',
        delay: 1000,
    },
    removeOnComplete: true,
    removeOnFail: 1000, // keep last 1000 failed jobs
};

// Queue definitions
export const campaignDispatchQueue = new Queue('campaignDispatchQueue', {
    connection: redisConnection as any,
    defaultJobOptions,
});

export const messageSendQueue = new Queue('messageSendQueue', {
    connection: redisConnection as any,
    defaultJobOptions,
});

export const analyticsQueue = new Queue('analyticsQueue', {
    connection: redisConnection as any,
    defaultJobOptions,
});

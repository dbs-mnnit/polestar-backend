"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyticsQueue = exports.messageSendQueue = exports.campaignDispatchQueue = exports.redisConnection = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const config_1 = require("./config");
const logger_1 = require("./logger");
exports.redisConnection = new ioredis_1.default(config_1.config.REDIS_URL, {
    maxRetriesPerRequest: null,
});
exports.redisConnection.on('error', (err) => {
    logger_1.logger.error(err, 'Redis connection error');
});
exports.redisConnection.on('ready', () => {
    logger_1.logger.info('✅ Redis connection ready');
});
const defaultJobOptions = {
    attempts: 3,
    backoff: {
        type: 'exponential',
        delay: 1000,
    },
    removeOnComplete: true,
    removeOnFail: 1000, // keep last 1000 failed jobs
};
// Queue definitions
exports.campaignDispatchQueue = new bullmq_1.Queue('campaignDispatchQueue', {
    connection: exports.redisConnection,
    defaultJobOptions,
});
exports.messageSendQueue = new bullmq_1.Queue('messageSendQueue', {
    connection: exports.redisConnection,
    defaultJobOptions,
});
exports.analyticsQueue = new bullmq_1.Queue('analyticsQueue', {
    connection: exports.redisConnection,
    defaultJobOptions,
});

import mongoose from 'mongoose';
import { config } from './config';
import { logger } from './logger';

export const connectDatabase = async () => {
    try {
        const conn = await mongoose.connect(config.MONGO_URI, {
            maxPoolSize: 100, // Optimized for scale
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        logger.error(`❌ MongoDB Connection Error: ${(error as Error).message}`);
        process.exit(1);
    }
};

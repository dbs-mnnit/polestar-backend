import { redisConnection as redis } from '../core/queue';
import { logger } from '../core/logger';

export class CacheService {
    /**
     * Set a value in cache with optional TTL (seconds)
     */
    static async set(key: string, value: any, ttl: number = 3600): Promise<void> {
        try {
            const data = JSON.stringify(value);
            await redis.set(key, data, 'EX', ttl);
        } catch (error) {
            logger.error(error, `Cache set failed for key: ${key}`);
        }
    }

    /**
     * Get a value from cache
     */
    static async get<T>(key: string): Promise<T | null> {
        try {
            const data = await redis.get(key);
            if (!data) return null;
            return JSON.parse(data) as T;
        } catch (error) {
            logger.error(error, `Cache get failed for key: ${key}`);
            return null;
        }
    }

    /**
     * Delete a key from cache
     */
    static async del(key: string): Promise<void> {
        try {
            await redis.del(key);
        } catch (error) {
            logger.error(error, `Cache del failed for key: ${key}`);
        }
    }

    /**
     * Generate a storefront cache key
     */
    static getStorefrontKey(slug: string): string {
        return `sf:${slug}`;
    }

    /**
     * Generate a product list cache key
     */
    static getProductsKey(businessId: string): string {
        return `prod:${businessId}`;
    }
}

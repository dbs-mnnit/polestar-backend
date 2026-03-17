"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheService = void 0;
const queue_1 = require("../core/queue");
const logger_1 = require("../core/logger");
class CacheService {
    /**
     * Set a value in cache with optional TTL (seconds)
     */
    static async set(key, value, ttl = 3600) {
        try {
            const data = JSON.stringify(value);
            await queue_1.redisConnection.set(key, data, 'EX', ttl);
        }
        catch (error) {
            logger_1.logger.error(error, `Cache set failed for key: ${key}`);
        }
    }
    /**
     * Get a value from cache
     */
    static async get(key) {
        try {
            const data = await queue_1.redisConnection.get(key);
            if (!data)
                return null;
            return JSON.parse(data);
        }
        catch (error) {
            logger_1.logger.error(error, `Cache get failed for key: ${key}`);
            return null;
        }
    }
    /**
     * Delete a key from cache
     */
    static async del(key) {
        try {
            await queue_1.redisConnection.del(key);
        }
        catch (error) {
            logger_1.logger.error(error, `Cache del failed for key: ${key}`);
        }
    }
    /**
     * Generate a storefront cache key
     */
    static getStorefrontKey(slug) {
        return `sf:${slug}`;
    }
    /**
     * Generate a product list cache key
     */
    static getProductsKey(businessId) {
        return `prod:${businessId}`;
    }
}
exports.CacheService = CacheService;

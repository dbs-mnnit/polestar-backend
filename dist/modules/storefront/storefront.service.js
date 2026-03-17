"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorefrontService = void 0;
const storefront_model_1 = require("./storefront.model");
const order_model_1 = require("./order.model");
const product_model_1 = require("../products/product.model");
const logger_1 = require("../../core/logger");
const nanoid_1 = require("nanoid");
const cache_1 = require("../../utils/cache");
class StorefrontService {
    static async setupStorefront(businessId, data) {
        const storefront = await storefront_model_1.Storefront.findOneAndUpdate({ businessId }, { ...data, businessId }, { upsert: true, new: true });
        // Invalidate cache
        if (storefront.slug) {
            await cache_1.CacheService.del(cache_1.CacheService.getStorefrontKey(storefront.slug));
        }
        return storefront;
    }
    static async getStorefrontBySlug(slug) {
        const cacheKey = cache_1.CacheService.getStorefrontKey(slug);
        const cached = await cache_1.CacheService.get(cacheKey);
        if (cached)
            return cached;
        const storefront = await storefront_model_1.Storefront.findOne({ slug, isActive: true }).populate('businessId', 'name');
        if (storefront) {
            await cache_1.CacheService.set(cacheKey, storefront, 300); // 5 min TTL
        }
        return storefront;
    }
    static async getStorefrontProducts(businessId) {
        const cacheKey = cache_1.CacheService.getProductsKey(businessId);
        const cached = await cache_1.CacheService.get(cacheKey);
        if (cached)
            return cached;
        const products = await product_model_1.Product.find({ businessId, isActive: true });
        if (products.length > 0) {
            await cache_1.CacheService.set(cacheKey, products, 300); // 5 min TTL
        }
        return products;
    }
    static async createOrder(businessId, orderData) {
        const orderNumber = `PS-${(0, nanoid_1.nanoid)(8).toUpperCase()}`;
        const order = await order_model_1.Order.create({
            ...orderData,
            businessId,
            orderNumber,
        });
        logger_1.logger.info(`🛒 Order ${orderNumber} created for business ${businessId}`);
        return order;
    }
    static async updatePaymentStatus(orderId, paymentStatus, paymentId) {
        const order = await order_model_1.Order.findByIdAndUpdate(orderId, { paymentStatus, paymentId }, { new: true });
        if (paymentStatus === 'paid' && order) {
            // Logic for loyalty points, notifications, etc.
            const { LoyaltyService } = require('../loyalty/loyalty.service');
            // Attempt to find customer or create if it was a guest
            // For now, assuming direct point addition if customerId exists
            if (order.customerId) {
                await LoyaltyService.addPoints(order.businessId.toString(), order.customerId.toString(), Math.floor(order.totalAmount / 10), // 1 point per 10 currency
                `Purchase order ${order.orderNumber}`);
            }
        }
        return order;
    }
}
exports.StorefrontService = StorefrontService;

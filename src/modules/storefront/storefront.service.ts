import { Storefront } from './storefront.model';
import { Order } from './order.model';
import { Product } from '../products/product.model';
import { logger } from '../../core/logger';
import { nanoid } from 'nanoid';
import { CacheService } from '../../utils/cache';

export class StorefrontService {
    static async setupStorefront(businessId: string, data: any) {
        const storefront = await Storefront.findOneAndUpdate(
            { businessId },
            { ...data, businessId },
            { upsert: true, new: true }
        );
        // Invalidate cache
        if (storefront.slug) {
            await CacheService.del(CacheService.getStorefrontKey(storefront.slug));
        }
        return storefront;
    }

    static async getStorefrontBySlug(slug: string) {
        const cacheKey = CacheService.getStorefrontKey(slug);
        const cached = await CacheService.get<any>(cacheKey);
        if (cached) return cached;

        const storefront = await Storefront.findOne({ slug, isActive: true }).populate('businessId', 'name');
        if (storefront) {
            await CacheService.set(cacheKey, storefront, 300); // 5 min TTL
        }
        return storefront;
    }

    static async getStorefrontProducts(businessId: string) {
        const cacheKey = CacheService.getProductsKey(businessId);
        const cached = await CacheService.get<any>(cacheKey);
        if (cached) return cached;

        const products = await Product.find({ businessId, isActive: true });
        if (products.length > 0) {
            await CacheService.set(cacheKey, products, 300); // 5 min TTL
        }
        return products;
    }

    static async createOrder(businessId: string, orderData: any) {
        const orderNumber = `PS-${nanoid(8).toUpperCase()}`;
        const order = await Order.create({
            ...orderData,
            businessId,
            orderNumber,
        });

        logger.info(`🛒 Order ${orderNumber} created for business ${businessId}`);
        return order;
    }

    static async updatePaymentStatus(orderId: string, paymentStatus: 'paid' | 'failed', paymentId?: string) {
        const order = await Order.findByIdAndUpdate(
            orderId,
            { paymentStatus, paymentId },
            { new: true }
        );

        if (paymentStatus === 'paid' && order) {
            // Logic for loyalty points, notifications, etc.
            const { LoyaltyService } = require('../loyalty/loyalty.service');
            // Attempt to find customer or create if it was a guest
            // For now, assuming direct point addition if customerId exists
            if (order.customerId) {
                await LoyaltyService.addPoints(
                    order.businessId.toString(),
                    order.customerId.toString(),
                    Math.floor(order.totalAmount / 10), // 1 point per 10 currency
                    `Purchase order ${order.orderNumber}`
                );
            }
        }

        return order;
    }
}

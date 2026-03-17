import { Coupon, ICoupon } from './coupon.model';
import { Order } from '../storefront/order.model';
import mongoose from 'mongoose';

export class PromotionService {
    /**
     * Validates if a coupon can be applied to a cart.
     */
    static async validateCoupon(
        businessId: string,
        code: string,
        customerId: string | undefined,
        subTotal: number,
        items: any[]
    ) {
        const coupon = await Coupon.findOne({ 
            businessId, 
            code: code.toUpperCase(), 
            isActive: true 
        });

        if (!coupon) {
            throw { statusCode: 404, message: 'Coupon not found or inactive' };
        }

        const now = new Date();
        if (now < coupon.validFrom || now > coupon.validTo) {
            throw { statusCode: 400, message: 'Coupon is expired or not yet valid' };
        }

        if (subTotal < coupon.minOrderValue) {
            throw { statusCode: 400, message: `Minimum order value of ${coupon.minOrderValue} required` };
        }

        if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) {
            throw { statusCode: 400, message: 'Coupon usage limit reached' };
        }

        if (customerId && coupon.usagePerCustomer > 0) {
            const usageRecords = await Order.countDocuments({ 
                customerId: new mongoose.Types.ObjectId(customerId), 
                appliedCoupon: coupon._id,
                paymentStatus: { $ne: 'failed' }
            });
            if (usageRecords >= coupon.usagePerCustomer) {
                throw { statusCode: 400, message: 'You have reached the usage limit for this coupon' };
            }
        }

        // Applicability check (Simplified for now - can be expanded for specific products)
        if (coupon.applicability !== 'all') {
            const isApplicable = items.some(item => {
                if (coupon.applicability === 'specific_products') {
                    return coupon.applicableProducts?.includes(item.productId);
                }
                // logic for specific_categories can be added here
                return true;
            });
            if (!isApplicable) {
                throw { statusCode: 400, message: 'Coupon is not applicable to any items in your cart' };
            }
        }

        return coupon;
    }

    /**
     * Calculates discount amount based on coupon rules.
     */
    static calculateDiscount(coupon: ICoupon, subTotal: number) {
        let discount = 0;
        if (coupon.type === 'percentage') {
            discount = (subTotal * coupon.value) / 100;
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        } else if (coupon.type === 'fixed') {
            discount = coupon.value;
        }

        return Math.min(discount, subTotal);
    }

    /**
     * Atomically increments coupon usage.
     */
    static async incrementUsage(couponId: mongoose.Types.ObjectId) {
        await Coupon.findByIdAndUpdate(couponId, { $inc: { usageCount: 1 } });
    }
}

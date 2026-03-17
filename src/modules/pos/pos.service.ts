import { POSSession, IPOSSession } from './pos-session.model';
import { Order } from '../storefront/order.model';
import { Business } from '../business/business.model';
import mongoose from 'mongoose';

export class POSService {
    static async openSession(businessId: string, staffId: string, openingBalance: number) {
        // Check if there is already an open session for this staff
        const existingSession = await POSSession.findOne({ businessId, staffId, status: 'open' });
        if (existingSession) {
            throw { statusCode: 400, message: 'You already have an open session' };
        }

        return await POSSession.create({
            businessId,
            staffId,
            openingBalance,
            status: 'open'
        });
    }

    static async closeSession(businessId: string, sessionId: string, cashActual: number, mismatchReason?: string) {
        const session = await POSSession.findOne({ _id: sessionId, businessId, status: 'open' });
        if (!session) {
            throw { statusCode: 404, message: 'Open session not found' };
        }

        // Calculate expected cash from POS orders in this session
        const orders = await Order.find({ posSessionId: session._id, paymentStatus: 'paid' });
        const totalSales = orders.reduce((acc, order) => acc + order.totalAmount, 0);
        
        const cashExpected = session.openingBalance + totalSales;

        session.status = 'closed';
        session.cashExpected = cashExpected;
        session.cashActual = cashActual;
        session.closingBalance = cashActual;
        session.mismatchReason = mismatchReason;
        session.closedAt = new Date();

        return await session.save();
    }

    static async getSessionStatus(businessId: string, staffId: string) {
        return await POSSession.findOne({ businessId, staffId, status: 'open' });
    }

    static async processPOSOrder(businessId: string, sessionId: string, orderData: any) {
        const session = await POSSession.findOne({ _id: sessionId, businessId, status: 'open' });
        if (!session) {
            throw { statusCode: 400, message: 'Active POS session is required to process sale' };
        }

        // Team Management: Check cash limits
        const business = await Business.findById(businessId);
        if (business?.teamConfig?.cashLimitPerShift) {
            const currentSales = await Order.find({ posSessionId: session._id, paymentStatus: 'paid' });
            const currentTotal = currentSales.reduce((acc, o) => acc + o.totalAmount, 0);
            if (currentTotal + orderData.totalAmount > business.teamConfig.cashLimitPerShift) {
                throw { statusCode: 403, message: 'Transaction exceeds shift cash limit. Please deposit cash or request override.' };
            }
        }

        // Generate order number
        const orderNumber = `POS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        let discountAmount = 0;
        let appliedCouponId = undefined;

        if (orderData.couponCode) {
            const { PromotionService } = require('../promotions/promotion.service');
            const coupon = await PromotionService.validateCoupon(
                businessId,
                orderData.couponCode,
                orderData.customerId,
                orderData.totalAmount, // Here totalAmount from req is subtotal
                orderData.items
            );
            discountAmount = PromotionService.calculateDiscount(coupon, orderData.totalAmount);
            appliedCouponId = coupon._id;
            await PromotionService.incrementUsage(coupon._id);
        }

        const finalAmount = orderData.totalAmount - discountAmount;

        let redemptionDiscount = 0;
        if (orderData.redeemedPoints && orderData.customerId) {
            const { LoyaltyService } = require('../promotions/loyalty.service');
            redemptionDiscount = await LoyaltyService.redeemPoints(
                businessId,
                orderData.customerId,
                orderData.redeemedPoints
            );
        }

        const netAmount = finalAmount - redemptionDiscount;

        let coinDiscount = 0;
        if (orderData.redeemedStarCoins && orderData.customerId) {
            const { StarCoinService } = require('../promotions/starcoin.service');
            coinDiscount = await StarCoinService.redeemCoins(
                businessId,
                orderData.customerId,
                orderData.redeemedStarCoins
            );
        }

        const finalFinalAmount = netAmount - coinDiscount;

        const order = await Order.create({
            ...orderData,
            businessId,
            orderNumber,
            source: 'pos',
            posSessionId: session._id,
            staffId: session.staffId,
            subTotal: orderData.totalAmount,
            discountAmount: discountAmount + redemptionDiscount + coinDiscount,
            appliedCoupon: appliedCouponId,
            totalAmount: finalFinalAmount,
            paymentStatus: 'paid', // POS orders are typically paid immediately
            deliveryStatus: 'delivered' // POS orders are typically delivered immediately
        });

        // Loyalty: Accrue points for the sale
        if (orderData.customerId) {
            const { LoyaltyService } = require('../promotions/loyalty.service');
            await LoyaltyService.accruePoints(businessId, orderData.customerId, finalFinalAmount);
            
            // StarCoin Network: Accrue global coins
            const { StarCoinService } = require('../promotions/starcoin.service');
            await StarCoinService.awardCoins(orderData.customerId, businessId, finalFinalAmount, order._id.toString());
        }

        return order;
    }
}

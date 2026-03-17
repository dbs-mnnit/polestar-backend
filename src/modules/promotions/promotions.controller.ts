import { Request, Response, NextFunction } from 'express';
import { PromotionService } from './promotion.service';
import { Coupon } from './coupon.model';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class PromotionsController {
    static async createCoupon(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const coupon = await Coupon.create({
                ...req.body,
                businessId: business._id
            });
            APIResponse.success(res, coupon, 'Coupon created successfully', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getCoupons(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const coupons = await Coupon.find({ businessId: business._id });
            APIResponse.success(res, coupons);
        } catch (error) {
            next(error);
        }
    }

    static async applyCoupon(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { code, subTotal, items, customerId } = req.body;
            
            const coupon = await PromotionService.validateCoupon(
                business._id.toString(),
                code,
                customerId,
                subTotal,
                items
            );

            const discountAmount = PromotionService.calculateDiscount(coupon, subTotal);

            APIResponse.success(res, {
                couponId: coupon._id,
                code: coupon.code,
                discountAmount,
                finalAmount: subTotal - discountAmount
            }, 'Coupon applied successfully');
        } catch (error) {
            next(error);
        }
    }

    static async getPromotionAnalytics(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { Order } = require('../storefront/order.model');
            const { Coupon } = require('./coupon.model');

            const analytics = await Order.aggregate([
                {
                    $match: {
                        businessId: business._id,
                        appliedCoupon: { $exists: true, $ne: null }
                    }
                },
                {
                    $group: {
                        _id: "$appliedCoupon",
                        redemptionCount: { $sum: 1 },
                        totalDiscountGiven: { $sum: "$discountAmount" },
                        totalRevenueGenerated: { $sum: "$totalAmount" }
                    }
                },
                {
                    $lookup: {
                        from: "coupons",
                        localField: "_id",
                        foreignField: "_id",
                        as: "couponDetails"
                    }
                },
                { $unwind: "$couponDetails" }
            ]);

            APIResponse.success(res, analytics, 'Promotion analytics retrieved');
        } catch (error) {
            next(error);
        }
    }

    static async getCustomerLoyalty(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { customerId } = req.params;
            const { Customer } = require('../customers/customers.model');
            const customer = await Customer.findOne({ _id: customerId, businessId: business._id });
            
            if (!customer) {
                APIResponse.error(res, 'Customer not found', 404);
                return;
            }

            APIResponse.success(res, {
                points: customer.loyaltyPoints,
                totalEarned: customer.totalPointsEarned,
                tier: customer.tier
            });
        } catch (error) {
            next(error);
        }
    }

    static async getStarCoinBalance(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { User } = require('../auth/auth.model');
            const user = await User.findById(req.user!.id);
            APIResponse.success(res, { balance: user.starCoinBalance });
        } catch (error) {
            next(error);
        }
    }

    static async getCoinSettlement(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { StarCoinService } = require('./starcoin.service');
            const report = await StarCoinService.getSettlementReport(business._id.toString());
            APIResponse.success(res, report);
        } catch (error) {
            next(error);
        }
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsController = void 0;
const subscriptions_service_1 = require("./subscriptions.service");
const business_service_1 = require("../business/business.service");
class SubscriptionsController {
    static async getSubscription(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await subscriptions_service_1.SubscriptionsService.getSubscription(business._id.toString());
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async upgradeSubscription(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await subscriptions_service_1.SubscriptionsService.upgradeSubscription(business._id.toString(), req.body.plan);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Subscription upgraded successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async cancelSubscription(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await subscriptions_service_1.SubscriptionsService.cancelSubscription(business._id.toString());
            res.status(200).json({
                success: true,
                data: result,
                message: 'Subscription canceled',
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.SubscriptionsController = SubscriptionsController;

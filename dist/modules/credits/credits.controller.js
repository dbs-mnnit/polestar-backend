"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreditsController = void 0;
const credits_service_1 = require("./credits.service");
const business_service_1 = require("../business/business.service");
class CreditsController {
    static async getCredits(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await credits_service_1.CreditsService.getWallet(business._id.toString());
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async purchaseCredits(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const { amount } = req.body;
            const result = await credits_service_1.CreditsService.purchaseCredits(business._id.toString(), amount);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Credits purchased successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getHistory(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const limit = parseInt(req.query.limit) || 50;
            const skip = parseInt(req.query.skip) || 0;
            const result = await credits_service_1.CreditsService.getHistory(business._id.toString(), limit, skip);
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.CreditsController = CreditsController;

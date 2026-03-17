"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsController = void 0;
const analytics_service_1 = require("./analytics.service");
const business_service_1 = require("../business/business.service");
const response_1 = require("../../utils/response");
class AnalyticsController {
    static async getOverview(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await analytics_service_1.AnalyticsService.getOverview(business._id.toString());
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async getCampaignAnalytics(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await analytics_service_1.AnalyticsService.getCampaignAnalytics(business._id.toString(), req.params.id);
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async getDailyStats(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const days = parseInt(req.query.days) || 7;
            const result = await analytics_service_1.AnalyticsService.getDailyStats(business._id.toString(), days);
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AnalyticsController = AnalyticsController;

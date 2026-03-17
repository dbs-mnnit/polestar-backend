"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpsController = void 0;
const product_service_1 = require("../products/product.service");
const insights_service_1 = require("../support/insights.service");
const business_service_1 = require("../business/business.service");
const analytics_service_1 = require("../business/analytics.service");
const report_service_1 = require("../business/report.service");
const response_1 = require("../../utils/response");
class OpsController {
    static async addProduct(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const product = await product_service_1.ProductService.createProduct(business._id.toString(), req.body);
            response_1.APIResponse.success(res, product, 'Product added', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getProducts(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const products = await product_service_1.ProductService.getProducts(business._id.toString());
            response_1.APIResponse.success(res, products);
        }
        catch (error) {
            next(error);
        }
    }
    static async getCampaignInsights(req, res, next) {
        try {
            const { campaignId } = req.params;
            const insights = await insights_service_1.GrowthInsightsService.getCampaignInsights(campaignId);
            response_1.APIResponse.success(res, insights);
        }
        catch (error) {
            next(error);
        }
    }
    // Advanced Growth Analytics
    static async getGrowthMetrics(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const { days } = req.query;
            const metrics = await analytics_service_1.AnalyticsService.getGrowthMetrics(business._id.toString(), days ? parseInt(days) : 30);
            response_1.APIResponse.success(res, metrics);
        }
        catch (error) {
            next(error);
        }
    }
    static async getTopProducts(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const products = await analytics_service_1.AnalyticsService.getTopPerformingProducts(business._id.toString());
            response_1.APIResponse.success(res, products);
        }
        catch (error) {
            next(error);
        }
    }
    static async getWeeklyReport(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const report = await report_service_1.ReportService.generateWeeklyHealthReport(business._id.toString());
            response_1.APIResponse.success(res, report);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.OpsController = OpsController;

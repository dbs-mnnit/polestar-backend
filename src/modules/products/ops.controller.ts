import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../products/product.service';
import { GrowthInsightsService } from '../support/insights.service';
import { BusinessService } from '../business/business.service';
import { AnalyticsService } from '../business/analytics.service';
import { ReportService } from '../business/report.service';
import { InventoryService } from '../products/inventory.service';
import { APIResponse } from '../../utils/response';

export class OpsController {
    static async addProduct(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const product = await ProductService.createProduct(business._id.toString(), req.body);
            APIResponse.success(res, product, 'Product added', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getProducts(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const products = await ProductService.getProducts(business._id.toString());
            APIResponse.success(res, products);
        } catch (error) {
            next(error);
        }
    }

    static async getCampaignInsights(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { campaignId } = req.params;
            const insights = await GrowthInsightsService.getCampaignInsights(campaignId);
            APIResponse.success(res, insights);
        } catch (error) {
            next(error);
        }
    }

    // Advanced Growth Analytics
    static async getGrowthMetrics(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { days } = req.query;
            const metrics = await AnalyticsService.getGrowthMetrics(business._id.toString(), days ? parseInt(days as string) : 30);
            APIResponse.success(res, metrics);
        } catch (error) {
            next(error);
        }
    }

    static async getTopProducts(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const products = await AnalyticsService.getTopPerformingProducts(business._id.toString());
            APIResponse.success(res, products);
        } catch (error) {
            next(error);
        }
    }

    static async getWeeklyReport(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const report = await ReportService.generateWeeklyHealthReport(business._id.toString());
            APIResponse.success(res, report);
        } catch (error) {
            next(error);
        }
    }

    static async getInventoryAnalytics(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const analytics = await InventoryService.getInventoryAnalytics(business._id.toString());
            APIResponse.success(res, analytics);
        } catch (error) {
            next(error);
        }
    }

    static async suggestPurchaseOrders(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { ProcurementService } = require('./procurement.service');
            const result = await ProcurementService.suggestPurchaseOrders(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async sendPurchaseOrder(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { ProcurementService } = require('./procurement.service');
            const result = await ProcurementService.sendPurchaseOrder(req.params.poId);
            APIResponse.success(res, result, 'Purchase order sent to vendor');
        } catch (error) {
            next(error);
        }
    }

    static async calculateShippingRates(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { LogisticsService } = require('../logistics/logistics.service');
            const { originZip, destZip, weight } = req.query;
            const rates = await LogisticsService.calculateRates(originZip, destZip, parseFloat(weight as string));
            APIResponse.success(res, rates);
        } catch (error) {
            next(error);
        }
    }
}

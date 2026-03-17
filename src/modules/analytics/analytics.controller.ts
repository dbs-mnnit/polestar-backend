import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';
import { MaskingUtils } from '../../utils/masking';

export class AnalyticsController {
    static async getOverview(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await AnalyticsService.getOverview(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getCampaignAnalytics(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await AnalyticsService.getCampaignAnalytics(
                business._id.toString(),
                req.params.id as string
            );
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getDailyStats(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const days = parseInt(req.query.days as string) || 7;
            const result = await AnalyticsService.getDailyStats(business._id.toString(), days);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }
}

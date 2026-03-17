import { Request, Response, NextFunction } from 'express';
import { AIStudioService } from './studio.service';
import { BusinessService } from '../business/business.service';
import { MarginService } from './margin.service';
import { APIResponse } from '../../utils/response';

export class StudioController {
    static async generateBanner(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { goal } = req.body;
            const banner = await AIStudioService.generateMarketingBanner(business.name, goal);
            res.status(200).json({ success: true, data: banner });
        } catch (error) {
            next(error);
        }
    }

    static async generateABTests(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { baseCopy } = req.body;
            const variations = await AIStudioService.generateABTestVariations(baseCopy);
            res.status(200).json({ success: true, data: variations });
        } catch (error) {
            next(error);
        }
    }

    static async getMarginAnalysis(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await MarginService.getMarginAnalysis(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getDemandPrediction(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await MarginService.getDemandPrediction(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }
}

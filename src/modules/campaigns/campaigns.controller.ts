import { Request, Response, NextFunction } from 'express';
import { CampaignsService } from './campaigns.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class CampaignsController {
    static async createCampaign(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CampaignsService.createCampaign(business._id.toString(), req.body);
            APIResponse.success(res, result, 'Campaign created successfully', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getCampaigns(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const limit = parseInt(req.query.limit as string) || 50;
            const skip = parseInt(req.query.skip as string) || 0;

            const result = await CampaignsService.getCampaigns(business._id.toString(), limit, skip);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getCampaignById(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CampaignsService.getCampaignById(business._id.toString(), req.params.id as string);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async launchCampaign(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CampaignsService.launchCampaign(business._id.toString(), req.params.id as string);
            APIResponse.success(res, result, 'Campaign launched into queue');
        } catch (error) {
            next(error);
        }
    }
}

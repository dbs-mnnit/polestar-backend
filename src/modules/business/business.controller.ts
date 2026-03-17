import { Request, Response, NextFunction } from 'express';
import { BusinessService } from './business.service';
import { APIResponse } from '../../utils/response';

export class BusinessController {
    static async createBusiness(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await BusinessService.createBusiness(req.user!.id, req.body);
            APIResponse.success(res, result, 'Business profile created', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getBusiness(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await BusinessService.getBusiness(req.user!.id);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async updateBusiness(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await BusinessService.updateBusiness(req.user!.id, req.body);
            APIResponse.success(res, result, 'Business profile updated');
        } catch (error) {
            next(error);
        }
    }

    static async getHealthScore(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await BusinessService.getMerchantHealthScore(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getStaffIncentives(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { month, year } = req.query;
            const { StaffService } = require('./staff.service');
            const result = await StaffService.getMonthlyIncentives(
                business._id.toString(),
                parseInt(month as string) || new Date().getMonth() + 1,
                parseInt(year as string) || new Date().getFullYear()
            );
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }
}

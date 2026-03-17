import { Request, Response, NextFunction } from 'express';
import { ReceivablesService } from './receivables.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class ReceivablesController {
    static async createReceivable(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ReceivablesService.createReceivable(business._id.toString(), req.body);
            APIResponse.success(res, result, 'Receivable created', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getReceivables(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ReceivablesService.getReceivables(business._id.toString(), req.query);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getAgingBuckets(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ReceivablesService.getAgingBuckets(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async recordPayment(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { amount } = req.body;
            if (!amount || amount <= 0) {
                APIResponse.error(res, 'Valid payment amount is required', 400);
                return;
            }
            const result = await ReceivablesService.recordPayment(req.params.id, amount);
            APIResponse.success(res, result, 'Payment recorded successfully');
        } catch (error) {
            next(error);
        }
    }
}

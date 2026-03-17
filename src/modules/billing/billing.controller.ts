import { Request, Response, NextFunction } from 'express';
import { BillingService } from './billing.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class BillingController {
    static async getInvoices(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await BillingService.getInvoices(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async handlePaymentSuccess(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { transactionId } = req.body;
            const result = await BillingService.updatePaymentStatus(transactionId, 'paid');
            APIResponse.success(res, result, 'Payment confirmed and credits added');
        } catch (error) {
            next(error);
        }
    }
}

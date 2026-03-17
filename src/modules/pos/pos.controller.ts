import { Request, Response, NextFunction } from 'express';
import { POSService } from './pos.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';
import { auditLogger } from '../../core/auditLogger';

export class POSController {
    static async openSession(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { openingBalance } = req.body;
            const result = await POSService.openSession(business._id.toString(), req.user.id, openingBalance);
            
            await auditLogger(req, 'OPEN_POS_SESSION', 'POS', result._id.toString(), 'Staff opened new POS shift');
            
            APIResponse.success(res, result, 'POS session opened', 201);
        } catch (error) {
            next(error);
        }
    }

    static async closeSession(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { cashActual, mismatchReason } = req.body;
            const result = await POSService.closeSession(business._id.toString(), req.params.id, cashActual, mismatchReason);
            
            await auditLogger(req, 'CLOSE_POS_SESSION', 'POS', req.params.id, `Staff closed shift. Cash mismatch: ${cashActual}`);
            
            APIResponse.success(res, result, 'POS session closed');
        } catch (error) {
            next(error);
        }
    }

    static async getSessionStatus(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await POSService.getSessionStatus(business._id.toString(), req.user.id);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async processSale(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { sessionId, orderData } = req.body;
            const result = await POSService.processPOSOrder(business._id.toString(), sessionId, orderData);
            
            await auditLogger(req, 'PROCESS_POS_SALE', 'Order', result._id.toString(), `Counter sale processed for ${result.totalAmount}`);
            
            APIResponse.success(res, result, 'POS sale processed', 201);
        } catch (error) {
            next(error);
        }
    }
}

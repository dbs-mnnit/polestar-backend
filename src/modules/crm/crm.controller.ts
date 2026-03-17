import { Request, Response, NextFunction } from 'express';
import { CRMService } from './crm.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';
import { auditLogger } from '../../core/auditLogger';

export class CRMController {
    static async createLead(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CRMService.createLead(business._id.toString(), req.body);
            
            await auditLogger(req, 'CREATE_LEAD', 'CRM', result._id.toString(), `New lead created: ${result.name}`);
            
            APIResponse.success(res, result, 'Lead created', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getLeads(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CRMService.getLeads(business._id.toString(), req.query);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async createQuote(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CRMService.createQuote(business._id.toString(), req.params.leadId, req.body);
            
            await auditLogger(req, 'CREATE_QUOTE', 'CRM', result._id.toString(), `Quote generated for lead ${req.params.leadId}`);
            
            APIResponse.success(res, result, 'Quote created', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getQuotes(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CRMService.getQuotes(business._id.toString(), req.query.leadId as string);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async convertQuote(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CRMService.convertQuoteToOrder(business._id.toString(), req.params.id);
            
            await auditLogger(req, 'CONVERT_QUOTE', 'Order', result._id.toString(), `Quote converted to order ${result.orderNumber}`);
            
            APIResponse.success(res, result, 'Quote converted to order successfully');
        } catch (error) {
            next(error);
        }
    }
}

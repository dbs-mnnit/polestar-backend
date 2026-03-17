import { Request, Response, NextFunction } from 'express';
import { FinanceService } from './finance.service';
import { BusinessService } from '../business/business.service';
import { CFOBotService } from './cfo.service';
import { APIResponse } from '../../utils/response';
import { auditLogger } from '../../core/auditLogger';

export class FinanceController {
    static async addExpense(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const expense = await FinanceService.addExpense(business._id.toString(), req.body);
            APIResponse.success(res, expense, 'Expense added', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getExpenses(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const expenses = await FinanceService.getExpenses(business._id.toString(), req.query);
            APIResponse.success(res, expenses);
        } catch (error) {
            next(error);
        }
    }

    static async getIncomeStatement(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { startDate, endDate } = req.query;
            const start = startDate ? new Date(startDate as string) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
            const end = endDate ? new Date(endDate as string) : new Date();

            const statement = await FinanceService.getIncomeStatement(business._id.toString(), start, end);
            APIResponse.success(res, statement);
        } catch (error) {
            next(error);
        }
    }

    static async getCFOAdvice(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const advice = await CFOBotService.getFinancialAdvice(business._id.toString());
            APIResponse.success(res, advice);
        } catch (error) {
            next(error);
        }
    }

    static async getCashFlowForecast(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const days = parseInt(req.query.days as string) || 30;
            const result = await FinanceService.getCashFlowForecast(business._id.toString(), days);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getDataRoom(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { LenderService } = require('./lender.service');
            const result = await LenderService.generateDataRoom(business._id.toString());
            
            await auditLogger(req, 'EXPORT_DATA_ROOM', 'Finance', business._id.toString(), 'Lender-ready data room generated');
            
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async getGSTRReport(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { month, year } = req.query;
            const { GSTService } = require('./gst.service');
            const maskPII = req.user.role === 'staff';
            const result = await GSTService.generateGSTRReport(business._id.toString(), parseInt(month as string), parseInt(year as string), maskPII);
            
            await auditLogger(req, 'EXPORT_GST_REPORT', 'Finance', business._id.toString(), `GSTR Report exported for ${month}/${year}`);
            
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async validateEInvoice(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { GSTService } = require('./gst.service');
            const result = await GSTService.validateEInvoiceData(req.params.orderId);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async processOCR(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            if (!req.file) throw new Error('No receipt image provided');
            const business = await BusinessService.getBusiness(req.user!.id);
            const { ExpenseService } = require('./expense.service');
            const expense = await ExpenseService.processReceiptOCR(
                business._id.toString(), 
                req.file.buffer, 
                req.file.mimetype
            );
            APIResponse.success(res, expense, 'Receipt processed and expense created', 201);
        } catch (error) {
            next(error);
        }
    }
}

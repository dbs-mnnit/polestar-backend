import { Request, Response, NextFunction } from 'express';
import { CustomersService } from './customers.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';
import fs from 'fs';

export class CustomersController {
    static async createCustomer(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CustomersService.createCustomer(business._id.toString(), req.body);
            APIResponse.success(res, result, 'Customer created', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getCustomers(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const limit = parseInt(req.query.limit as string) || 50;
            const skip = parseInt(req.query.skip as string) || 0;
            const result = await CustomersService.getCustomers(business._id.toString(), req.query, limit, skip);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async updateCustomer(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CustomersService.updateCustomer(business._id.toString(), req.params.id, req.body);
            APIResponse.success(res, result, 'Customer updated');
        } catch (error) {
            next(error);
        }
    }

    static async deleteCustomer(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CustomersService.deleteCustomer(business._id.toString(), req.params.id);
            APIResponse.success(res, result, 'Customer deleted');
        } catch (error) {
            next(error);
        }
    }

    static async bulkUpload(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            if (!req.file) {
                APIResponse.error(res, 'No CSV file uploaded', 400);
                return;
            }
            const business = await BusinessService.getBusiness(req.user!.id);
            const fileBuffer = fs.readFileSync(req.file.path);
            const result = await CustomersService.processBulkUpload(business._id.toString(), fileBuffer);
            APIResponse.success(res, result, 'CSV import processed');
        } catch (error) {
            next(error);
        }
    }

    static async exportCSV(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CustomersService.getCSVExport(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }
}

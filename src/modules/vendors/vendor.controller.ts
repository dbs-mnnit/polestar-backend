import { Request, Response, NextFunction } from 'express';
import { VendorService } from './vendor.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class VendorController {
    static async addVendor(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const vendor = await VendorService.createVendor(business._id.toString(), req.body);
            APIResponse.success(res, vendor, 'Vendor added', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getVendors(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const vendors = await VendorService.getVendors(business._id.toString());
            APIResponse.success(res, vendors);
        } catch (error) {
            next(error);
        }
    }

    static async createPurchaseOrder(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const po = await VendorService.createPurchaseOrder(business._id.toString(), req.body);
            APIResponse.success(res, po, 'Purchase order created', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getPurchaseOrders(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const pos = await VendorService.getPurchaseOrders(business._id.toString());
            APIResponse.success(res, pos);
        } catch (error) {
            next(error);
        }
    }
}

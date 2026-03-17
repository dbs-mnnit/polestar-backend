import { Request, Response, NextFunction } from 'express';
import { StorefrontService } from './storefront.service';
import { BusinessService } from '../business/business.service';
import { OrderOrchestratorService } from './orchestrator.service';
import { ONDCService } from './ondc.service';
import { APIResponse } from '../../utils/response';

export class StorefrontController {
    // MERCHANT: Setup storefront
    static async setupStorefront(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const storefront = await StorefrontService.setupStorefront(business._id.toString(), req.body);
            res.status(200).json({ success: true, data: storefront });
        } catch (error) {
            next(error);
        }
    }

    // PUBLIC: Get storefront by slug
    static async getStorefront(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { slug } = req.params;
            const storefront = await StorefrontService.getStorefrontBySlug(slug as string);
            if (!storefront) {
                res.status(404).json({ success: false, message: 'Storefront not found' });
                return;
            }
            res.status(200).json({ success: true, data: storefront });
        } catch (error) {
            next(error);
        }
    }

    // PUBLIC: Get products for a storefront
    static async getStorefrontProducts(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { slug } = req.params;
            const storefront = await StorefrontService.getStorefrontBySlug(slug as string);
            if (!storefront) {
                res.status(404).json({ success: false, message: 'Storefront not found' });
                return;
            }
            const products = await StorefrontService.getStorefrontProducts(storefront.businessId.toString());
            res.status(200).json({ success: true, data: products });
        } catch (error) {
            next(error);
        }
    }

    // PUBLIC: Place order via storefront
    static async placeOrder(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { slug } = req.params;
            const storefront = await StorefrontService.getStorefrontBySlug(slug as string);
            if (!storefront) {
                res.status(404).json({ success: false, message: 'Storefront not found' });
                return;
            }
            const order = await StorefrontService.createOrder(storefront.businessId.toString(), req.body);
            res.status(201).json({ success: true, data: order });
        } catch (error) {
            next(error);
        }
    }

    // MERCHANT: Get unified order queue
    static async getOrderQueue(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await OrderOrchestratorService.getUnifiedOrderQueue(business._id.toString(), req.query);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    // MERCHANT: Update order status
    static async updateOrderStatus(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { status } = req.body;
            const result = await OrderOrchestratorService.updateOrderStatus(req.params.id, status);
            APIResponse.success(res, result, 'Order status updated');
        } catch (error) {
            next(error);
        }
    }

    // MERCHANT: Get ONDC Catalog
    static async getONDCCatalog(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ONDCService.formatCatalogForONDC(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }
}

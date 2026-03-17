"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorefrontController = void 0;
const storefront_service_1 = require("./storefront.service");
const business_service_1 = require("../business/business.service");
class StorefrontController {
    // MERCHANT: Setup storefront
    static async setupStorefront(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const storefront = await storefront_service_1.StorefrontService.setupStorefront(business._id.toString(), req.body);
            res.status(200).json({ success: true, data: storefront });
        }
        catch (error) {
            next(error);
        }
    }
    // PUBLIC: Get storefront by slug
    static async getStorefront(req, res, next) {
        try {
            const { slug } = req.params;
            const storefront = await storefront_service_1.StorefrontService.getStorefrontBySlug(slug);
            if (!storefront) {
                res.status(404).json({ success: false, message: 'Storefront not found' });
                return;
            }
            res.status(200).json({ success: true, data: storefront });
        }
        catch (error) {
            next(error);
        }
    }
    // PUBLIC: Get products for a storefront
    static async getStorefrontProducts(req, res, next) {
        try {
            const { slug } = req.params;
            const storefront = await storefront_service_1.StorefrontService.getStorefrontBySlug(slug);
            if (!storefront) {
                res.status(404).json({ success: false, message: 'Storefront not found' });
                return;
            }
            const products = await storefront_service_1.StorefrontService.getStorefrontProducts(storefront.businessId.toString());
            res.status(200).json({ success: true, data: products });
        }
        catch (error) {
            next(error);
        }
    }
    // PUBLIC: Place order via storefront
    static async placeOrder(req, res, next) {
        try {
            const { slug } = req.params;
            const storefront = await storefront_service_1.StorefrontService.getStorefrontBySlug(slug);
            if (!storefront) {
                res.status(404).json({ success: false, message: 'Storefront not found' });
                return;
            }
            const order = await storefront_service_1.StorefrontService.createOrder(storefront.businessId.toString(), req.body);
            res.status(201).json({ success: true, data: order });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.StorefrontController = StorefrontController;

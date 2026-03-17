"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorController = void 0;
const vendor_service_1 = require("./vendor.service");
const business_service_1 = require("../business/business.service");
const response_1 = require("../../utils/response");
class VendorController {
    static async addVendor(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const vendor = await vendor_service_1.VendorService.createVendor(business._id.toString(), req.body);
            response_1.APIResponse.success(res, vendor, 'Vendor added', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getVendors(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const vendors = await vendor_service_1.VendorService.getVendors(business._id.toString());
            response_1.APIResponse.success(res, vendors);
        }
        catch (error) {
            next(error);
        }
    }
    static async createPurchaseOrder(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const po = await vendor_service_1.VendorService.createPurchaseOrder(business._id.toString(), req.body);
            response_1.APIResponse.success(res, po, 'Purchase order created', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getPurchaseOrders(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const pos = await vendor_service_1.VendorService.getPurchaseOrders(business._id.toString());
            response_1.APIResponse.success(res, pos);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.VendorController = VendorController;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorService = void 0;
const vendor_model_1 = require("./vendor.model");
const purchase_order_model_1 = require("./purchase-order.model");
class VendorService {
    static async createVendor(businessId, data) {
        return await vendor_model_1.Vendor.create({ ...data, businessId });
    }
    static async getVendors(businessId) {
        return await vendor_model_1.Vendor.find({ businessId }).sort({ name: 1 });
    }
    static async createPurchaseOrder(businessId, data) {
        // Calculate total amount if not provided
        if (!data.totalAmount) {
            data.totalAmount = data.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
        }
        return await purchase_order_model_1.PurchaseOrder.create({ ...data, businessId });
    }
    static async getPurchaseOrders(businessId) {
        return await purchase_order_model_1.PurchaseOrder.find({ businessId }).populate('vendorId', 'name').sort({ createdAt: -1 });
    }
    static async updatePOStatus(poId, status) {
        return await purchase_order_model_1.PurchaseOrder.findByIdAndUpdate(poId, { status }, { new: true });
    }
}
exports.VendorService = VendorService;

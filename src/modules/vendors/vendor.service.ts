import { Vendor } from './vendor.model';
import { PurchaseOrder } from './purchase-order.model';

export class VendorService {
    static async createVendor(businessId: string, data: any) {
        return await Vendor.create({ ...data, businessId });
    }

    static async getVendors(businessId: string) {
        return await Vendor.find({ businessId }).sort({ name: 1 });
    }

    static async createPurchaseOrder(businessId: string, data: any) {
        // Calculate total amount if not provided
        if (!data.totalAmount) {
            data.totalAmount = data.items.reduce((acc: number, item: any) => acc + (item.quantity * item.unitPrice), 0);
        }
        return await PurchaseOrder.create({ ...data, businessId });
    }

    static async getPurchaseOrders(businessId: string) {
        return await PurchaseOrder.find({ businessId }).populate('vendorId', 'name').sort({ createdAt: -1 });
    }

    static async updatePOStatus(poId: string, status: string) {
        return await PurchaseOrder.findByIdAndUpdate(poId, { status }, { new: true });
    }
}

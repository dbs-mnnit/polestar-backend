import { Product } from './product.model';
import { PurchaseOrder } from '../vendors/purchase-order.model';
import { Vendor } from '../vendors/vendor.model';
import mongoose from 'mongoose';
import { logger } from '../../core/logger';

export class ProcurementService {
    /**
     * Scans for products below reorder level and suggests Draft Purchase Orders.
     * Consolidates items by Vendor.
     */
    static async suggestPurchaseOrders(businessId: string) {
        // 1. Find all products below reorder level that have a vendorId
        const lowStockProducts = await Product.find({
            businessId,
            isActive: true,
            vendorId: { $exists: true, $ne: null },
            $expr: { $lte: ['$stockLevel', '$reorderLevel'] }
        });

        if (lowStockProducts.length === 0) {
            return { message: 'No products require reordering at this time.', suggestedOrders: [] };
        }

        // 2. Group items by Vendor
        const vendorGroups: Record<string, any[]> = {};
        for (const product of lowStockProducts) {
            const vId = product.vendorId!.toString();
            if (!vendorGroups[vId]) vendorGroups[vId] = [];
            
            // Suggest reordering up to a certain safety stock level (e.g., 2x reorderLevel or a fixed quantity)
            const reorderLevel = product.reorderLevel || 10;
            const suggestQty = (reorderLevel * 2) - product.stockLevel;
            const finalQty = suggestQty > 0 ? suggestQty : 10; // Fallback

            vendorGroups[vId].push({
                productId: product._id,
                name: product.name,
                quantity: finalQty,
                unitPrice: product.costPrice || 0,
                totalPrice: finalQty * (product.costPrice || 0)
            });
        }

        const suggestedOrders = [];

        // 3. Create Draft POs
        for (const [vendorId, items] of Object.entries(vendorGroups)) {
            const subTotal = items.reduce((acc, item) => acc + item.totalPrice, 0);
            const orderNumber = `PO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

            const po = new PurchaseOrder({
                businessId,
                vendorId,
                orderNumber,
                items,
                subTotal,
                taxAmount: subTotal * 0.18, // Default GST estimation
                totalAmount: subTotal * 1.18,
                status: 'draft',
                notes: 'Auto-suggested based on low stock levels.'
            });

            await po.save();
            suggestedOrders.push(po);
        }

        return {
            count: suggestedOrders.length,
            suggestedOrders
        };
    }

    /**
     * Finalizes and sends a PO to the vendor.
     */
    static async sendPurchaseOrder(poId: string) {
        const po = await PurchaseOrder.findById(poId).populate('vendorId');
        if (!po) throw new Error('Purchase Order not found');

        if (po.status !== 'draft') {
            throw new Error(`Cannot send PO in ${po.status} status`);
        }

        // In a real scenario, this would trigger email/WhatsApp service
        // For now, we simulate the 'sent' status
        po.status = 'sent';
        await po.save();

        logger.info(`Purchase Order ${po.orderNumber} sent to vendor`);
        return po;
    }
}

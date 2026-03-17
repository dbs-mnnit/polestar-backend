import { Order, IOrder } from '../storefront/order.model';
import mongoose from 'mongoose';

export class OrderOrchestratorService {
    /**
     * Consolidates orders from all channels (Online, POS, CRM, ONDC)
     * into a single unified workspace for the merchant.
     */
    static async getUnifiedOrderQueue(businessId: string, filters: any = {}) {
        const query: any = { businessId };

        if (filters.source) query.source = filters.source;
        if (filters.status) query.deliveryStatus = filters.status;
        
        // Date range filtering
        if (filters.startDate && filters.endDate) {
            query.createdAt = {
                $gte: new Date(filters.startDate),
                $lte: new Date(filters.endDate)
            };
        }

        const orders = await Order.find(query)
            .sort({ createdAt: -1 })
            .limit(filters.limit ? parseInt(filters.limit) : 50);

        return {
            total: orders.length,
            onlineCount: orders.filter(o => o.source === 'online').length,
            posCount: orders.filter(o => o.source === 'pos').length,
            orders: orders.map(o => ({
                id: o._id,
                orderNumber: o.orderNumber,
                source: o.source,
                customer: o.customerDetails.name,
                total: o.totalAmount,
                paymentStatus: o.paymentStatus,
                deliveryStatus: o.deliveryStatus,
                createdAt: o.createdAt
            }))
        };
    }

    static async updateOrderStatus(orderId: string, status: 'shipped' | 'delivered' | 'cancelled') {
        const order = await Order.findByIdAndUpdate(
            orderId,
            { deliveryStatus: status },
            { new: true }
        );
        if (!order) throw { statusCode: 404, message: 'Order not found' };
        return order;
    }
}

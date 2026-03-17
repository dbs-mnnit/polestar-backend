import { Order, IOrder } from '../storefront/order.model';
import mongoose from 'mongoose';
import { MaskingUtils } from '../../utils/masking';

export class GSTService {
    static async generateGSTRReport(businessId: string, month: number, year: number, maskPII: boolean = false) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        const orders = await Order.find({
            businessId,
            paymentStatus: 'paid',
            createdAt: { $gte: startDate, $lte: endDate }
        });

        // Basic GST mapping (typically 18% inclusive for MSMEs in this context)
        const report = orders.map((order: IOrder) => {
            const taxableValue = Math.round(order.totalAmount / 1.18);
            const totalTax = order.totalAmount - taxableValue;
            const gstAmount = Math.round(totalTax / 2); // Split CGST/SGST

            return {
                orderNumber: order.orderNumber,
                customer: order.customerDetails.name,
                phone: maskPII ? MaskingUtils.maskPhone(order.customerDetails.phone || '') : order.customerDetails.phone,
                totalAmount: order.totalAmount,
                taxableValue,
                cgst: gstAmount,
                sgst: gstAmount,
                igst: 0, // Simplified for now
                date: order.createdAt
            };
        });

        const totals = report.reduce((acc: any, curr: any) => ({
            taxableValue: acc.taxableValue + curr.taxableValue,
            cgst: acc.cgst + curr.cgst,
            sgst: acc.sgst + curr.sgst,
            totalAmount: acc.totalAmount + curr.totalAmount
        }), { taxableValue: 0, cgst: 0, sgst: 0, totalAmount: 0 });

        return {
            period: `${month}/${year}`,
            invoices: report,
            summary: totals
        };
    }

    static async validateEInvoiceData(orderId: string) {
        const order = await Order.findById(orderId);
        if (!order) throw { statusCode: 404, message: 'Order not found' };

        const errors: string[] = [];
        if (!order.customerDetails.phone) errors.push('Customer phone missing');
        if (!order.customerDetails.address) errors.push('Customer address missing');
        if (order.totalAmount <= 0) errors.push('Amount must be greater than zero');

        return {
            orderId,
            orderNumber: order.orderNumber,
            isReady: errors.length === 0,
            errors
        };
    }
}

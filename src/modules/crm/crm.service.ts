import { Lead, ILead } from './lead.model';
import { Quote, IQuote } from './quote.model';
import { Order } from '../storefront/order.model';
import mongoose from 'mongoose';

export class CRMService {
    static async createLead(businessId: string, data: any) {
        return await Lead.create({ ...data, businessId });
    }

    static async getLeads(businessId: string, filters: any = {}) {
        const query: any = { businessId };
        if (filters.status) query.status = filters.status;
        if (filters.source) query.source = filters.source;
        return await Lead.find(query).sort({ createdAt: -1 });
    }

    static async createQuote(businessId: string, leadId: string, data: any) {
        const lead = await Lead.findOne({ _id: leadId, businessId });
        if (!lead) throw { statusCode: 404, message: 'Lead not found' };

        const quoteNumber = `QT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const validUntil = new Date();
        validUntil.setDate(validUntil.getDate() + 7); // Default 7 days validity

        return await Quote.create({
            ...data,
            businessId,
            leadId,
            quoteNumber,
            validUntil: data.validUntil || validUntil
        });
    }

    static async getQuotes(businessId: string, leadId?: string) {
        const query: any = { businessId };
        if (leadId) query.leadId = leadId;
        return await Quote.find(query).sort({ createdAt: -1 });
    }

    static async convertQuoteToOrder(businessId: string, quoteId: string) {
        const quote = await Quote.findOne({ _id: quoteId, businessId, status: { $ne: 'converted' } }).populate('leadId');
        if (!quote) throw { statusCode: 404, message: 'Quote not found or already converted' };

        const lead = quote.leadId as any;

        // Create Order
        const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const order = await Order.create({
            businessId,
            orderNumber,
            items: quote.items,
            totalAmount: quote.totalAmount,
            paymentStatus: 'pending',
            deliveryStatus: 'pending',
            customerDetails: {
                name: lead.name,
                email: lead.email || 'n/a',
                phone: lead.phone,
            },
            source: 'pos' // Or a new CRM source
        });

        // Update Quote and Lead Status
        quote.status = 'converted';
        await quote.save();

        lead.status = 'converted';
        await lead.save();

        return order;
    }
}

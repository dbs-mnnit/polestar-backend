import { Receivable, IReceivable } from './receivable.model';
import mongoose from 'mongoose';
import { WhatsAppProviderFactory } from '../../providers/whatsapp.provider';
import { SMSProviderFactory } from '../../providers/sms.provider';
import { EmailProviderFactory } from '../../providers/email.provider';
import { logger } from '../../core/logger';

export class ReceivablesService {
    static async createReceivable(businessId: string, data: any) {
        const balanceDue = data.amount;
        return await Receivable.create({ ...data, businessId, balanceDue });
    }

    static async getReceivables(businessId: string, filters: any = {}) {
        const query: any = { businessId: new mongoose.Types.ObjectId(businessId) };
        if (filters.status) query.status = filters.status;
        if (filters.customerId) query.customerId = new mongoose.Types.ObjectId(filters.customerId);
        
        return await Receivable.find(query).sort({ dueDate: 1 }).populate('customerId', 'name email phone');
    }

    static async getAgingBuckets(businessId: string) {
        const now = new Date();
        const buckets = [
            { label: '0-30 Days', min: 0, max: 30 },
            { label: '31-45 Days', min: 31, max: 45 },
            { label: '46-60 Days', min: 46, max: 60 },
            { label: 'Over 60 Days', min: 61, max: 9999 },
        ];

        const results = await Promise.all(
            buckets.map(async (bucket) => {
                const startDate = new Date();
                startDate.setDate(now.getDate() - bucket.max);
                const endDate = new Date();
                endDate.setDate(now.getDate() - bucket.min);

                const data = await Receivable.aggregate([
                    {
                        $match: {
                            businessId: new mongoose.Types.ObjectId(businessId),
                            status: { $in: ['pending', 'partially_paid'] },
                            dueDate: { $gte: startDate, $lte: endDate },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            totalAmount: { $sum: '$balanceDue' },
                            count: { $sum: 1 },
                        },
                    },
                ]);

                return {
                    label: bucket.label,
                    amount: data.length > 0 ? data[0].totalAmount : 0,
                    count: data.length > 0 ? data[0].count : 0,
                };
            })
        );

        return results;
    }

    static async recordPayment(receivableId: string, paymentAmount: number) {
        const receivable = await Receivable.findById(receivableId);
        if (!receivable) throw { statusCode: 404, message: 'Receivable not found' };

        receivable.balanceDue -= paymentAmount;
        if (receivable.balanceDue <= 0) {
            receivable.balanceDue = 0;
            receivable.status = 'paid';
            receivable.collectionDate = new Date();
            
            // Re-calculate behavior score for this customer
            await this.updateCustomerBehaviorScore(receivable.customerId.toString());
        } else {
            receivable.status = 'partially_paid';
        }

        return await receivable.save();
    }

    static async updateCustomerBehaviorScore(customerId: string) {
        const pastInvoices = await Receivable.find({
            customerId: new mongoose.Types.ObjectId(customerId),
            status: 'paid',
        })
            .sort({ collectionDate: -1 })
            .limit(10);

        if (pastInvoices.length === 0) return;

        let totalScore = 0;
        pastInvoices.forEach((inv) => {
            let score = 100;
            const delayDays = Math.max(0, (inv.collectionDate!.getTime() - inv.dueDate.getTime()) / (1000 * 60 * 60 * 24));
            
            // Deduct 2 points for every 10 days of delay
            score -= Math.floor(delayDays / 10) * 2;
            totalScore += Math.max(0, score);
        });

        const avgScore = Math.round(totalScore / pastInvoices.length);
        
        // Update all open receivables for this customer with the new score
        await Receivable.updateMany(
            { customerId: new mongoose.Types.ObjectId(customerId), status: { $ne: 'paid' } },
            { customerBehaviorScore: avgScore }
        );
    }

    static async generatePayNowLink(receivableId: string) {
        // In a real scenario, this would generate a specific Razorpay/Stripe session
        // For now, we point to the storefront checkout with the receivable ID
        return `https://polestar.shop/pay/${receivableId}`;
    }

    static async sendReminder(receivableId: string, level: 1 | 2 | 3 | 4) {
        const receivable = await Receivable.findById(receivableId).populate('customerId', 'name email phone');
        if (!receivable) throw { statusCode: 404, message: 'Receivable not found' };

        const customer = receivable.customerId as any;
        const payLink = await this.generatePayNowLink(receivableId);
        let message = '';

        switch (level) {
            case 1:
                message = `Hello ${customer.name}, gentle reminder that your invoice #${receivable.invoiceNumber} for ${receivable.currency} ${receivable.balanceDue} is due soon on ${receivable.dueDate.toLocaleDateString()}. Pay here: ${payLink}`;
                break;
            case 2:
                message = `Hi ${customer.name}, your payment for invoice #${receivable.invoiceNumber} is due today. Amount: ${receivable.currency} ${receivable.balanceDue}. Please pay here: ${payLink}`;
                break;
            case 3:
                message = `Urgent: Your payment for #${receivable.invoiceNumber} is overdue. Please settle this immediately to avoid service disruption. Statement link: ${payLink}`;
                break;
            case 4:
                message = `Final Notice: Invoice #${receivable.invoiceNumber} is significantly overdue. We are offering a 5% discount if settled in 24 hours. Contact us or pay here: ${payLink}`;
                break;
        }

        // Send via multiple channels based on intensity
        const results = await Promise.all([
            WhatsAppProviderFactory.getProvider().sendWhatsApp({ to: customer.phone, body: message }),
            SMSProviderFactory.getProvider().sendSMS({ to: customer.phone, body: message }),
            level >= 3 ? EmailProviderFactory.getProvider().sendEmail({
                to: customer.email,
                subject: `Billing Alert: Invoice #${receivable.invoiceNumber}`,
                html: `<p>${message}</p>`,
            }) : Promise.resolve(true),
        ]);

        receivable.reminderCount += 1;
        receivable.lastReminderSentAt = new Date();
        await receivable.save();

        logger.info(`Reminder level ${level} sent for receivable ${receivableId}`);
        return { success: true, channels: results };
    }
}

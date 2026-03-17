import { Business } from '../business/business.model';
import { FinanceService } from './finance.service';
import { ReceivablesService } from '../receivables/receivables.service';
import { Customer } from '../customers/customers.model';
import { Product } from '../products/product.model';
import mongoose from 'mongoose';

export class LenderService {
    /**
     * Generates a "Data Room" packet for lenders.
     * Includes GST summary, sales trends, receivables ledger, and customer health.
     */
    static async generateDataRoom(businessId: string) {
        const business = await Business.findById(businessId);
        if (!business) throw { statusCode: 404, message: 'Business not found' };

        const [incomeStatement, agingBuckets, receivables, topCustomers] = await Promise.all([
            FinanceService.getIncomeStatement(businessId, new Date(new Date().setMonth(new Date().getMonth() - 6)), new Date()),
            ReceivablesService.getAgingBuckets(businessId),
            ReceivablesService.getReceivables(businessId),
            Customer.find({ businessId }).sort({ lastPurchaseDate: -1 }).limit(10),
        ]);

        const topProducts = await Product.find({ businessId }).sort({ createdAt: -1 }).limit(10);

        return {
            timestamp: new Date(),
            businessProfile: {
                name: business.name,
                category: business.category,
                compliance: business.compliance,
            },
            financialHealth: {
                sixMonthRevenue: incomeStatement.totalRevenue,
                sixMonthExpenses: incomeStatement.totalExpenses,
                netProfit: incomeStatement.netProfit,
            },
            receivablesAnalysis: {
                summary: agingBuckets,
                totalPending: agingBuckets.reduce((acc, curr) => acc + curr.amount, 0),
                ledger: receivables.map(r => ({
                    invoice: r.invoiceNumber,
                    customer: (r.customerId as any).name,
                    amount: r.amount,
                    balance: r.balanceDue,
                    dueDate: r.dueDate,
                    status: r.status,
                    behaviorScore: r.customerBehaviorScore,
                })),
            },
            growthIndicators: {
                topCustomers: topCustomers.map(c => ({ name: c.name, lastActive: c.lastPurchaseDate })),
                activeSkuCount: topProducts.length,
            }
        };
    }
}

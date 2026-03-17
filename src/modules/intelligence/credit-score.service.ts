import { Order } from '../storefront/order.model';
import { Expense } from '../finance/expense.model';
import { Receivable } from '../receivables/receivable.model';
import { Customer } from '../customers/customers.model';
import mongoose from 'mongoose';

export class CreditScoreService {
    /**
     * Calculates a proprietary business credit score (0-100)
     * based on revenue consistency, receivables health, expense discipline, and growth.
     */
    static async calculateScore(businessId: string) {
        const now = new Date();
        const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        const bId = new mongoose.Types.ObjectId(businessId);

        // 1. Revenue Consistency (25%)
        const monthlyRevenue = await Order.aggregate([
            { $match: { businessId: bId, paymentStatus: 'paid', createdAt: { $gte: ninetyDaysAgo } } },
            { $group: { _id: { $month: '$createdAt' }, revenue: { $sum: '$totalAmount' } } },
        ]);
        const revenues = monthlyRevenue.map(m => m.revenue);
        const avgRevenue = revenues.length > 0 ? revenues.reduce((a, b) => a + b, 0) / revenues.length : 0;
        const revenueVariance = revenues.length > 1
            ? revenues.reduce((s, r) => s + Math.pow(r - avgRevenue, 2), 0) / revenues.length
            : 0;
        const revenueScore = Math.min(100, Math.max(0, 100 - (revenueVariance / (avgRevenue || 1)) * 10));

        // 2. Receivables Health (20%)
        const receivables = await Receivable.find({ businessId: bId, status: { $in: ['pending', 'partially_paid'] } });
        const totalDue = receivables.reduce((s: number, r: any) => s + (r.balanceDue || 0), 0);
        const overdueCount = receivables.filter((r: any) => r.dueDate && new Date(r.dueDate) < now).length;
        const receivablesScore = overdueCount === 0 ? 95 : Math.max(30, 95 - overdueCount * 10);

        // 3. Cash Flow Stability (20%)
        const cashFlowScore = avgRevenue > 0 ? Math.min(95, (avgRevenue / (totalDue || avgRevenue)) * 50 + 45) : 50;

        // 4. Customer Growth (15%)
        const customerCount = await Customer.countDocuments({ businessId: bId });
        const newCustomers = await Customer.countDocuments({
            businessId: bId,
            createdAt: { $gte: ninetyDaysAgo }
        });
        const growthRate = customerCount > 0 ? (newCustomers / customerCount) * 100 : 0;
        const customerScore = Math.min(100, 50 + growthRate * 2);

        // 5. Expense Discipline (20%)
        const expenses = await Expense.aggregate([
            { $match: { businessId: bId, createdAt: { $gte: ninetyDaysAgo } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);
        const totalExpenses = expenses.length > 0 ? expenses[0].total : 0;
        const expenseRatio = avgRevenue > 0 ? (totalExpenses / (avgRevenue * 3)) : 1; // 3 months
        const expenseScore = expenseRatio < 0.6 ? 90 : expenseRatio < 0.8 ? 70 : 50;

        // Weighted average
        const overall = Math.round(
            revenueScore * 0.25 +
            receivablesScore * 0.20 +
            cashFlowScore * 0.20 +
            customerScore * 0.15 +
            expenseScore * 0.20
        );

        return {
            overall: Math.min(100, Math.max(0, overall)),
            breakdown: [
                { factor: 'Revenue Consistency', score: Math.round(revenueScore), weight: '25%' },
                { factor: 'Receivables Health', score: Math.round(receivablesScore), weight: '20%' },
                { factor: 'Cash Flow Stability', score: Math.round(cashFlowScore), weight: '20%' },
                { factor: 'Customer Growth', score: Math.round(customerScore), weight: '15%' },
                { factor: 'Expense Discipline', score: Math.round(expenseScore), weight: '20%' },
            ],
            tier: overall >= 80 ? 'Excellent' : overall >= 60 ? 'Good' : 'Needs Improvement',
        };
    }
}

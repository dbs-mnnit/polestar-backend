import { Expense } from './expense.model';
import { Billing } from '../billing/billing.model';
import { Receivable } from '../receivables/receivable.model';
import mongoose from 'mongoose';

export class FinanceService {
    static async addExpense(businessId: string, data: any) {
        return await Expense.create({ ...data, businessId });
    }

    static async getExpenses(businessId: string, filters: any = {}) {
        const query: any = { businessId };
        if (filters.category) query.category = filters.category;
        if (filters.startDate && filters.endDate) {
            query.date = { $gte: new Date(filters.startDate), $lte: new Date(filters.endDate) };
        }
        return await Expense.find(query).sort({ date: -1 });
    }

    static async getIncomeStatement(businessId: string, startDate: Date, endDate: Date) {
        const [revenue, expenses] = await Promise.all([
            Billing.aggregate([
                { $match: { businessId: new mongoose.Types.ObjectId(businessId), status: 'paid', createdAt: { $gte: startDate, $lte: endDate } } },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            Expense.aggregate([
                { $match: { businessId: new mongoose.Types.ObjectId(businessId), createdAt: { $gte: startDate, $lte: endDate } } },
                { $group: { _id: '$category', total: { $sum: '$amount' } } },
            ]),
        ]);

        const totalRevenue = revenue.length > 0 ? revenue[0].total : 0;
        const expenseBreakdown = expenses.map(e => ({ category: e._id, amount: e.total }));
        const totalExpenses = expenseBreakdown.reduce((acc, curr) => acc + curr.amount, 0);

        return {
            totalRevenue,
            totalExpenses,
            netProfit: totalRevenue - totalExpenses,
            expenseBreakdown,
        };
    }

    static async getCashFlowForecast(businessId: string, days: number = 30) {
        const now = new Date();
        const futureDate = new Date();
        futureDate.setDate(now.getDate() + days);

        const [receivables, expenses] = await Promise.all([
            // Expected Inflow from Receivables
            Receivable.aggregate([
                {
                    $match: {
                        businessId: new mongoose.Types.ObjectId(businessId),
                        status: { $in: ['pending', 'partially_paid'] },
                        $or: [
                            { promisedDate: { $lte: futureDate } },
                            { dueDate: { $lte: futureDate } }
                        ]
                    }
                },
                {
                    $group: {
                        _id: null,
                        expectedInflow: { $sum: '$balanceDue' }
                    }
                }
            ]),
            // Estimated Outflow (Average historical expenses)
            Expense.aggregate([
                { $match: { businessId: new mongoose.Types.ObjectId(businessId) } },
                { $group: { _id: null, avgMonthly: { $avg: '$amount' } } }
            ])
        ]);

        const expectedInflow = receivables.length > 0 ? receivables[0].expectedInflow : 0;
        const estimatedOutflow = (expenses.length > 0 ? expenses[0].avgMonthly : 0) * (days / 30);

        return {
            forecastDays: days,
            expectedInflow,
            estimatedOutflow,
            netCashPosition: expectedInflow - estimatedOutflow,
            confidence: expectedInflow > 0 ? 'medium' : 'low' // Basic heuristic for now
        };
    }
}

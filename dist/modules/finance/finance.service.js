"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceService = void 0;
const expense_model_1 = require("./expense.model");
const billing_model_1 = require("../billing/billing.model");
const mongoose_1 = __importDefault(require("mongoose"));
class FinanceService {
    static async addExpense(businessId, data) {
        return await expense_model_1.Expense.create({ ...data, businessId });
    }
    static async getExpenses(businessId, filters = {}) {
        const query = { businessId };
        if (filters.category)
            query.category = filters.category;
        if (filters.startDate && filters.endDate) {
            query.date = { $gte: new Date(filters.startDate), $lte: new Date(filters.endDate) };
        }
        return await expense_model_1.Expense.find(query).sort({ date: -1 });
    }
    static async getIncomeStatement(businessId, startDate, endDate) {
        const [revenue, expenses] = await Promise.all([
            billing_model_1.Billing.aggregate([
                { $match: { businessId: new mongoose_1.default.Types.ObjectId(businessId), status: 'paid', createdAt: { $gte: startDate, $lte: endDate } } },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            expense_model_1.Expense.aggregate([
                { $match: { businessId: new mongoose_1.default.Types.ObjectId(businessId), createdAt: { $gte: startDate, $lte: endDate } } },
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
}
exports.FinanceService = FinanceService;

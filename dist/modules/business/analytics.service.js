"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const order_model_1 = require("../storefront/order.model");
const customers_model_1 = require("../customers/customers.model");
const mongoose_1 = __importDefault(require("mongoose"));
class AnalyticsService {
    static async getGrowthMetrics(businessId, days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        // Revenue over time (Daily)
        const revenueTrend = await order_model_1.Order.aggregate([
            {
                $match: {
                    businessId: new mongoose_1.default.Types.ObjectId(businessId),
                    paymentStatus: 'paid',
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    totalRevenue: { $sum: "$totalAmount" },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);
        // Customer Acquisition Trend
        const customerTrend = await customers_model_1.Customer.aggregate([
            {
                $match: {
                    businessId: new mongoose_1.default.Types.ObjectId(businessId),
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    newCustomers: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);
        return {
            revenueTrend,
            customerTrend
        };
    }
    static async getTopPerformingProducts(businessId) {
        return await order_model_1.Order.aggregate([
            {
                $match: {
                    businessId: new mongoose_1.default.Types.ObjectId(businessId),
                    paymentStatus: 'paid'
                }
            },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.productId",
                    name: { $first: "$items.name" },
                    totalQuantity: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } }
                }
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 10 }
        ]);
    }
}
exports.AnalyticsService = AnalyticsService;

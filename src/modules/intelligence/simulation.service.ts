import { Order } from '../storefront/order.model';
import { GeminiProvider } from '../../providers/ai/gemini.provider';
import mongoose from 'mongoose';
import { logger } from '../../core/logger';

export class SimulationService {
    private static ai = new GeminiProvider();

    static async runSimulation(businessId: string, params: {
        priceChange: number; // percentage, e.g., +10 or -5
        discountChange: number;
        volumeChange: number;
        cogsChange: number;
    }) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Get current baseline metrics
        const baseline = await Order.aggregate([
            { $match: { businessId: new mongoose.Types.ObjectId(businessId), paymentStatus: 'paid', createdAt: { $gte: thirtyDaysAgo } } },
            { $group: { _id: null, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 }, avgOrder: { $avg: '$totalAmount' } } }
        ]);

        const current = baseline[0] || { revenue: 0, orders: 0, avgOrder: 0 };

        // Calculate projections
        const projectedRevenue = current.revenue * (1 + params.priceChange / 100) * (1 + params.volumeChange / 100) * (1 - params.discountChange / 100);
        const projectedCosts = current.revenue * 0.6 * (1 + params.cogsChange / 100) * (1 + params.volumeChange / 100);
        const projectedProfit = projectedRevenue - projectedCosts;
        const currentProfit = current.revenue - (current.revenue * 0.6);

        return {
            baseline: {
                revenue: Math.round(current.revenue),
                estimatedCosts: Math.round(current.revenue * 0.6),
                profit: Math.round(currentProfit),
                margin: current.revenue > 0 ? Math.round((currentProfit / current.revenue) * 100) : 0,
            },
            projected: {
                revenue: Math.round(projectedRevenue),
                estimatedCosts: Math.round(projectedCosts),
                profit: Math.round(projectedProfit),
                margin: projectedRevenue > 0 ? Math.round((projectedProfit / projectedRevenue) * 100) : 0,
            },
            delta: {
                revenue: Math.round(projectedRevenue - current.revenue),
                profit: Math.round(projectedProfit - currentProfit),
                revenuePercent: current.revenue > 0 ? Math.round(((projectedRevenue - current.revenue) / current.revenue) * 100) : 0,
                profitPercent: currentProfit > 0 ? Math.round(((projectedProfit - currentProfit) / currentProfit) * 100) : 0,
            }
        };
    }
}

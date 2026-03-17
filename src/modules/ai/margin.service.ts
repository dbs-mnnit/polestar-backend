import { Order } from '../storefront/order.model';
import { Product } from '../products/product.model';
import mongoose from 'mongoose';

export class MarginService {
    /**
     * Analyzes margin leakage by comparing COGS vs Sales Price.
     * Identifies products where margins have dropped significantly.
     */
    static async getMarginAnalysis(businessId: string) {
        const thresholdDate = new Date();
        thresholdDate.setMonth(thresholdDate.getMonth() - 1);

        const analysis = await Order.aggregate([
            {
                $match: {
                    businessId: new mongoose.Types.ObjectId(businessId),
                    paymentStatus: 'paid',
                    createdAt: { $gte: thresholdDate }
                }
            },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.productId",
                    name: { $first: "$items.name" },
                    avgSalesPrice: { $avg: "$items.price" },
                    totalQuantity: { $sum: "$items.quantity" }
                }
            }
        ]);

        const productIds = analysis.map(a => a._id);
        const products = await Product.find({ _id: { $in: productIds } });
        const productMap = new Map(products.map(p => [p._id.toString(), p]));

        const insights = analysis.map(item => {
            const product = productMap.get(item._id.toString());
            const basePrice = product?.price || item.avgSalesPrice;
            
            // Check for price erosion (Leakage)
            const isLeaking = item.avgSalesPrice < (basePrice * 0.95); // More than 5% erosion
            
            return {
                productId: item._id,
                name: item.name,
                avgSalesPrice: Math.round(item.avgSalesPrice),
                currentBasePrice: basePrice,
                status: isLeaking ? 'margin_leakage' : 'healthy',
                leakageReason: isLeaking ? 'Average sales price fallen 5%+ below list price' : 'n/a',
                actionAdvice: isLeaking ? 'Review staff-level discounts or promotional depth' : 'Healthy margins maintained'
            };
        });

        return {
            period: 'Last 30 Days',
            leakageCases: insights.filter(i => i.status === 'margin_leakage'),
            overallHealth: insights.some(i => i.status === 'margin_leakage') ? 'Needs Attention' : 'Optimal',
            summary: {
                totalAnalyzed: insights.length,
                leakedCount: insights.filter(i => i.status === 'margin_leakage').length
            }
        };
    }

    /**
     * Predicts demand for the next 7 days based on 14-day sales velocity.
     */
    static async getDemandPrediction(businessId: string) {
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

        const velocityData = await Order.aggregate([
            {
                $match: {
                    businessId: new mongoose.Types.ObjectId(businessId),
                    paymentStatus: 'paid',
                    createdAt: { $gte: fourteenDaysAgo }
                }
            },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.productId",
                    totalQty: { $sum: "$items.quantity" }
                }
            }
        ]);

        const productIds = velocityData.map(v => v._id);
        const products = await Product.find({ _id: { $in: productIds } });
        const productMap = new Map(products.map(p => [p._id.toString(), p]));

        return velocityData.map(v => {
            const product = productMap.get(v._id.toString());
            const dailyVelocity = v.totalQty / 14;
            const predictedDemand = Math.ceil(dailyVelocity * 7); // Next 7 days
            
            return {
                productId: v._id,
                name: product?.name || 'Unknown Product',
                currentStock: product?.stockLevel || 0,
                sevenDayPrediction: predictedDemand,
                restockUrgency: (product?.stockLevel || 0) < predictedDemand ? 'high' : 'low'
            };
        });
    }
}

import { GeminiProvider } from '../../providers/ai/gemini.provider';
import { Order } from '../storefront/order.model';
import { Product } from '../products/product.model';
import { Customer } from '../customers/customers.model';
import mongoose from 'mongoose';
import { logger } from '../../core/logger';

export class AIService {
    private static gemini = new GeminiProvider();

    /**
     * Generate marketing copy for campaigns (Email, SMS, WhatsApp)
     */
    static async generateCopy(type: 'email' | 'sms' | 'whatsapp', prompt: string, businessName: string) {
        const fullPrompt = `You are an expert marketing copywriter for a platform called Polestar. 
        Write a high-converting ${type} message for a business named "${businessName}".
        The merchant's goal is: ${prompt}.
        Make it persuasive, concise, and professional. 
        For email, include a subject line. 
        Include placeholders like {{customer.name}} where appropriate for personalization.`;

        return await this.gemini.generateText(fullPrompt);
    }

    /**
     * Generate SEO-optimized product descriptions
     */
    static async generateProductDescription(productName: string, category: string, features: string[], businessName: string) {
        const prompt = `You are an expert e-commerce copywriter.
        Generate a compelling product description for:
        
        Product: ${productName}
        Category: ${category}
        Features: ${features.join(', ')}
        Business: ${businessName}
        
        Provide a JSON response with:
        - "title": Optimized product title (max 80 chars)
        - "shortDescription": Punchy 1-liner for storefront cards (max 120 chars)
        - "longDescription": Detailed SEO-friendly description (150-250 words)
        - "seoKeywords": Array of 5-8 relevant search keywords
        - "bulletPoints": Array of 4-5 key selling points`;

        const result = await this.gemini.generateStructuredJSON(prompt);
        return result || {
            title: productName,
            shortDescription: `Premium ${category} product`,
            longDescription: `${productName} - a quality product from ${businessName}.`,
            seoKeywords: [category.toLowerCase()],
            bulletPoints: features
        };
    }

    /**
     * AI-powered smart pricing suggestions based on sales velocity and margins
     */
    static async suggestSmartPricing(businessId: string, productId: string) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Get sales data for this product
        const salesData = await Order.aggregate([
            {
                $match: {
                    businessId: new mongoose.Types.ObjectId(businessId),
                    paymentStatus: 'paid',
                    createdAt: { $gte: thirtyDaysAgo }
                }
            },
            { $unwind: "$items" },
            {
                $match: { "items.productId": new mongoose.Types.ObjectId(productId) }
            },
            {
                $group: {
                    _id: null,
                    avgPrice: { $avg: "$items.price" },
                    totalQty: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
                    minPrice: { $min: "$items.price" },
                    maxPrice: { $max: "$items.price" }
                }
            }
        ]);

        const product = await Product.findById(productId);
        if (!product) throw new Error('Product not found');

        const stats = salesData[0] || { avgPrice: product.price, totalQty: 0, totalRevenue: 0, minPrice: product.price, maxPrice: product.price };

        const prompt = `You are a pricing strategy expert for Indian MSMEs.
        Analyze this product's sales data and suggest optimal pricing:

        Product: ${product.name}
        Current Listed Price: ₹${product.price}
        Average Sold Price (30d): ₹${Math.round(stats.avgPrice)}
        Units Sold (30d): ${stats.totalQty}
        Total Revenue (30d): ₹${Math.round(stats.totalRevenue)}
        Price Range: ₹${stats.minPrice} - ₹${stats.maxPrice}

        Provide JSON with:
        - "recommendedPrice": number (optimal price in INR)
        - "priceRange": { "min": number, "max": number } (competitive range)
        - "strategy": string ("premium" | "competitive" | "penetration" | "value")
        - "reasoning": string (1-2 sentence explanation)
        - "projectedRevenueChange": string (e.g., "+12%" or "-5%")
        - "confidenceScore": number (0-100)`;

        const result = await this.gemini.generateStructuredJSON(prompt);
        return {
            product: { id: product._id, name: product.name, currentPrice: product.price },
            salesStats: stats,
            aiRecommendation: result || {
                recommendedPrice: product.price,
                strategy: 'maintain',
                reasoning: 'Insufficient data for AI recommendation',
                confidenceScore: 0
            }
        };
    }

    /**
     * AI-driven customer segmentation analysis
     */
    static async analyzeCustomerSegments(businessId: string) {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        // Aggregate customer purchase behavior
        const customerBehavior = await Order.aggregate([
            {
                $match: {
                    businessId: new mongoose.Types.ObjectId(businessId),
                    paymentStatus: 'paid',
                    createdAt: { $gte: ninetyDaysAgo }
                }
            },
            {
                $group: {
                    _id: "$customerId",
                    totalOrders: { $sum: 1 },
                    totalSpend: { $sum: "$totalAmount" },
                    avgOrderValue: { $avg: "$totalAmount" },
                    lastPurchase: { $max: "$createdAt" },
                    firstPurchase: { $min: "$createdAt" }
                }
            },
            { $sort: { totalSpend: -1 } }
        ]);

        const totalCustomers = customerBehavior.length;
        if (totalCustomers === 0) {
            return {
                segments: [],
                summary: 'No purchase data available for segmentation.',
                totalCustomers: 0
            };
        }

        // Calculate segment thresholds
        const spends = customerBehavior.map(c => c.totalSpend);
        const medianSpend = spends[Math.floor(spends.length / 2)] || 0;
        const now = new Date();

        const segments = {
            champions: customerBehavior.filter(c => c.totalOrders >= 5 && c.totalSpend > medianSpend * 2),
            loyalCustomers: customerBehavior.filter(c => c.totalOrders >= 3 && c.totalSpend > medianSpend),
            potentialLoyalists: customerBehavior.filter(c => c.totalOrders >= 2 && c.totalSpend <= medianSpend),
            newCustomers: customerBehavior.filter(c => c.totalOrders === 1 && (now.getTime() - new Date(c.firstPurchase).getTime()) < 30 * 24 * 60 * 60 * 1000),
            atRisk: customerBehavior.filter(c => (now.getTime() - new Date(c.lastPurchase).getTime()) > 60 * 24 * 60 * 60 * 1000),
        };

        const prompt = `You are a customer analytics expert for Indian MSMEs.
        Based on these customer segments, provide strategic recommendations:

        Champions (High Value + Frequent): ${segments.champions.length} customers
        Loyal Customers: ${segments.loyalCustomers.length} customers
        Potential Loyalists: ${segments.potentialLoyalists.length} customers
        New Customers: ${segments.newCustomers.length} customers
        At Risk (60+ days inactive): ${segments.atRisk.length} customers
        Total: ${totalCustomers} customers

        Provide JSON with:
        - "topInsight": string (most important finding, 1 sentence)
        - "segmentActions": array of { "segment": string, "action": string, "channel": string, "priority": "high"|"medium"|"low" }
        - "retentionScore": number (0-100, overall business health)
        - "growthOpportunity": string (biggest growth lever, 1 sentence)`;

        const aiAnalysis = await this.gemini.generateStructuredJSON(prompt);

        return {
            totalCustomers,
            segments: [
                { name: 'Champions', count: segments.champions.length, color: '#6366f1', avgSpend: Math.round(segments.champions.reduce((a, c) => a + c.totalSpend, 0) / (segments.champions.length || 1)) },
                { name: 'Loyal', count: segments.loyalCustomers.length, color: '#8b5cf6', avgSpend: Math.round(segments.loyalCustomers.reduce((a, c) => a + c.totalSpend, 0) / (segments.loyalCustomers.length || 1)) },
                { name: 'Potential', count: segments.potentialLoyalists.length, color: '#06b6d4', avgSpend: Math.round(segments.potentialLoyalists.reduce((a, c) => a + c.totalSpend, 0) / (segments.potentialLoyalists.length || 1)) },
                { name: 'New', count: segments.newCustomers.length, color: '#10b981', avgSpend: Math.round(segments.newCustomers.reduce((a, c) => a + c.totalSpend, 0) / (segments.newCustomers.length || 1)) },
                { name: 'At Risk', count: segments.atRisk.length, color: '#ef4444', avgSpend: Math.round(segments.atRisk.reduce((a, c) => a + c.totalSpend, 0) / (segments.atRisk.length || 1)) },
            ],
            aiAnalysis: aiAnalysis || {
                topInsight: 'Insufficient data for AI analysis',
                segmentActions: [],
                retentionScore: 0,
                growthOpportunity: 'Focus on acquiring more customers'
            }
        };
    }

    /**
     * Generate daily business insights digest
     */
    static async generateBusinessInsights(businessId: string) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

        // Current week metrics
        const currentWeek = await Order.aggregate([
            { $match: { businessId: new mongoose.Types.ObjectId(businessId), paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
            { $group: { _id: null, revenue: { $sum: "$totalAmount" }, orders: { $sum: 1 }, avgOrder: { $avg: "$totalAmount" } } }
        ]);

        // Previous week metrics
        const prevWeek = await Order.aggregate([
            { $match: { businessId: new mongoose.Types.ObjectId(businessId), paymentStatus: 'paid', createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } } },
            { $group: { _id: null, revenue: { $sum: "$totalAmount" }, orders: { $sum: 1 }, avgOrder: { $avg: "$totalAmount" } } }
        ]);

        const current = currentWeek[0] || { revenue: 0, orders: 0, avgOrder: 0 };
        const previous = prevWeek[0] || { revenue: 0, orders: 0, avgOrder: 0 };

        // Top selling products this week
        const topProducts = await Order.aggregate([
            { $match: { businessId: new mongoose.Types.ObjectId(businessId), paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
            { $unwind: "$items" },
            { $group: { _id: "$items.name", qty: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } } } },
            { $sort: { revenue: -1 } },
            { $limit: 5 }
        ]);

        const revenueChange = previous.revenue > 0 ? ((current.revenue - previous.revenue) / previous.revenue * 100).toFixed(1) : 'N/A';

        const prompt = `You are a friendly business advisor for an Indian MSME merchant using Polestar platform.
        Generate a concise weekly business digest based on these metrics:

        This Week: ₹${Math.round(current.revenue)} revenue, ${current.orders} orders, ₹${Math.round(current.avgOrder)} avg order
        Last Week: ₹${Math.round(previous.revenue)} revenue, ${previous.orders} orders
        Revenue Change: ${revenueChange}%
        Top Products: ${topProducts.map(p => `${p._id} (${p.qty} sold, ₹${Math.round(p.revenue)})`).join(', ')}

        Provide JSON with:
        - "headline": string (1 punchy line about this week's performance)
        - "insights": array of 3-4 strings (bullet-point observations)
        - "recommendation": string (1 specific actionable suggestion)
        - "sentiment": "positive" | "neutral" | "concerning"
        - "scoreOutOf10": number`;

        const aiDigest = await this.gemini.generateStructuredJSON(prompt);

        return {
            metrics: {
                currentWeek: { revenue: Math.round(current.revenue), orders: current.orders, avgOrder: Math.round(current.avgOrder) },
                previousWeek: { revenue: Math.round(previous.revenue), orders: previous.orders },
                revenueChange,
                topProducts
            },
            aiDigest: aiDigest || {
                headline: 'Business performance this week',
                insights: ['Revenue data is being compiled'],
                recommendation: 'Keep monitoring your sales trends',
                sentiment: 'neutral',
                scoreOutOf10: 5
            }
        };
    }
}

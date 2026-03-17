import { Product } from './product.model';
import { Order } from '../storefront/order.model';
import mongoose from 'mongoose';

export class InventoryService {
    static async getLowStockAlerts(businessId: string) {
        return await Product.find({
            businessId,
            isActive: true,
            $expr: { $lte: ['$stockLevel', '$reorderLevel'] }
        });
    }

    static async getDeadStock(businessId: string, days: number = 60) {
        const thresholdDate = new Date();
        thresholdDate.setDate(thresholdDate.getDate() - days);

        // Get products with no sales since thresholdDate
        const activeProducts = await Product.find({ businessId, isActive: true }).select('_id');
        const productIds = activeProducts.map(p => p._id);

        const productsWithSales = await Order.distinct('items.productId', {
            businessId: new mongoose.Types.ObjectId(businessId),
            createdAt: { $gte: thresholdDate }
        });

        // Convert to string set for efficient comparison
        const salesSet = new Set(productsWithSales.map(id => id.toString()));
        
        const deadStock = activeProducts.filter(p => !salesSet.has(p._id.toString()));

        // Return full product details for dead stock
        return await Product.find({ _id: { $in: deadStock.map(p => p._id) } });
    }

    static async getInventoryAnalytics(businessId: string) {
        const [lowStock, deadStock] = await Promise.all([
            this.getLowStockAlerts(businessId),
            this.getDeadStock(businessId)
        ]);

        return {
            lowStockCount: lowStock.length,
            deadStockCount: deadStock.length,
            lowStockItems: lowStock.slice(0, 5), // Top 5 urgent
            deadStockItems: deadStock.slice(0, 5) // Top 5 slow movers
        };
    }
}

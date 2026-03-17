import { Product } from './product.model';

export class ProductService {
    static async createProduct(businessId: string, data: any) {
        return await Product.create({ ...data, businessId });
    }

    static async getProducts(businessId: string) {
        return await Product.find({ businessId }).sort({ name: 1 });
    }

    static async updateStock(productId: string, stockChange: number) {
        const product = await Product.findById(productId);
        if (!product) throw new Error('Product not found');

        product.stockLevel += stockChange;

        // Potential for "Back in Stock" or "Low Stock" triggers here
        if (product.stockLevel < 5) {
            // Trigger low stock warning
        }

        return await product.save();
    }
}

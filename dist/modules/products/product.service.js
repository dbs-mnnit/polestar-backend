"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const product_model_1 = require("./product.model");
class ProductService {
    static async createProduct(businessId, data) {
        return await product_model_1.Product.create({ ...data, businessId });
    }
    static async getProducts(businessId) {
        return await product_model_1.Product.find({ businessId }).sort({ name: 1 });
    }
    static async updateStock(productId, stockChange) {
        const product = await product_model_1.Product.findById(productId);
        if (!product)
            throw new Error('Product not found');
        product.stockLevel += stockChange;
        // Potential for "Back in Stock" or "Low Stock" triggers here
        if (product.stockLevel < 5) {
            // Trigger low stock warning
        }
        return await product.save();
    }
}
exports.ProductService = ProductService;

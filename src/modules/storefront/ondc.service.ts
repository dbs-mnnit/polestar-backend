import { Product, IProduct } from '../products/product.model';
import { Business, IBusiness } from '../business/business.model';
import mongoose from 'mongoose';

export class ONDCService {
    /**
     * Formats the product catalog into ONDC-compliant JSON.
     * This follows the ONDC Retail Protocol (v1.2.x).
     */
    static async formatCatalogForONDC(businessId: string) {
        const [business, products] = await Promise.all([
            Business.findById(businessId),
            Product.find({ businessId, isActive: true }),
        ]);

        if (!business) throw { statusCode: 404, message: 'Business not found' };

        return {
            context: {
                domain: 'ONDC:RET10', // Default Retail
                action: 'search',
                timestamp: new Date(),
            },
            message: {
                catalog: {
                    "bpp/descriptor": {
                        name: business.name,
                        short_desc: business.category || 'MSME Merchant',
                        long_desc: business.address || '',
                        images: business.logoUrl ? [business.logoUrl] : [],
                    },
                    "bpp/providers": [
                        {
                            id: business._id.toString(),
                            descriptor: {
                                name: business.name,
                                short_desc: business.category || 'MSME Merchant',
                            },
                            items: products.map(product => ({
                                id: product._id.toString(),
                                descriptor: {
                                    name: product.name,
                                    short_desc: product.description || '',
                                },
                                price: {
                                    currency: 'INR',
                                    value: product.price.toString(),
                                },
                                category_id: product.ondcCategory || 'Standard',
                                quantity: {
                                    available: { count: product.stockLevel },
                                    maximum: { count: Math.min(product.stockLevel, 10) },
                                },
                            })),
                        },
                    ],
                },
            },
        };
    }

    static async updateSyncStatus(productId: string, status: 'synced' | 'failed') {
        return await Product.findByIdAndUpdate(
            productId,
            {
                'syncStatus.ondc': status,
                'syncStatus.lastSyncedAt': new Date(),
            },
            { new: true }
        );
    }
}

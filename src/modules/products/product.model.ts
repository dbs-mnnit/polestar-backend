/**
 * @swagger
 * components:
 *   schemas:
 *     ProductVariant:
 *       type: object
 *       required:
 *         - name
 *         - price
 *       properties:
 *         name: { type: string }
 *         sku: { type: string }
 *         price: { type: number }
 *         costPrice: { type: number }
 *         stockLevel: { type: number }
 *         attributes: { type: object }
 *     Product:
 *       type: object
 *       required:
 *         - businessId
 *         - name
 *         - price
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         vendorId:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         shortDescription:
 *           type: string
 *         type:
 *           type: string
 *           enum: [product, service, subscription, digital]
 *         category:
 *           type: string
 *         subcategory:
 *           type: string
 *         sku:
 *           type: string
 *         barcode:
 *           type: string
 *         price:
 *           type: number
 *         costPrice:
 *           type: number
 *         compareAtPrice:
 *           type: number
 *         taxRate:
 *           type: number
 *         unit:
 *           type: string
 *           enum: [pcs, kg, g, l, ml, m, cm, hr, min, session, visit, night, consultation, event, pack, box, dozen]
 *         stockLevel:
 *           type: number
 *         trackInventory:
 *           type: boolean
 *         allowBackorder:
 *           type: boolean
 *         isActive:
 *           type: boolean
 *         isFeatured:
 *           type: boolean
 *         images:
 *           type: array
 *           items: { type: string }
 *         tags:
 *           type: array
 *           items: { type: string }
 *         variants:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductVariant'
 *         attributes:
 *           type: object
 *         duration: { type: number, description: duration in minutes for services }
 *         bufferTime: { type: number }
 *         maxCapacity: { type: number }
 *         recurringInterval:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *         recurringPrice: { type: number }
 *         reorderLevel: { type: number }
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export const PRODUCT_TYPES = ['product', 'service', 'subscription', 'digital'] as const;
export type ProductType = typeof PRODUCT_TYPES[number];

export const UNIT_TYPES = ['pcs', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'hr', 'min', 'session', 'visit', 'night', 'consultation', 'event', 'pack', 'box', 'dozen'] as const;
export type UnitType = typeof UNIT_TYPES[number];

export interface IProductVariant {
    name: string;
    sku?: string;
    price: number;
    costPrice?: number;
    stockLevel: number;
    attributes: Record<string, string>;
}

export interface IProduct extends Document {
    businessId: mongoose.Types.ObjectId;
    vendorId?: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    shortDescription?: string;
    type: ProductType;
    category?: string;
    subcategory?: string;
    sku?: string;
    barcode?: string;
    price: number;
    costPrice?: number;
    compareAtPrice?: number;
    taxRate?: number;
    unit: UnitType;
    stockLevel: number;
    trackInventory: boolean;
    allowBackorder: boolean;
    isActive: boolean;
    isFeatured: boolean;
    images: string[];
    tags: string[];
    variants: IProductVariant[];
    attributes: Record<string, any>;
    // Service-specific
    duration?: number;
    bufferTime?: number;
    maxCapacity?: number;
    // Subscription-specific
    recurringInterval?: 'daily' | 'weekly' | 'monthly' | 'yearly';
    recurringPrice?: number;
    // ONDC
    ondcCategory?: string;
    ondcAttributes?: Record<string, any>;
    syncStatus?: {
        ondc?: 'synced' | 'pending' | 'failed';
        lastSyncedAt?: Date;
    };
    reorderLevel?: number;
    lastRestockedAt?: Date;
    seoKeywords?: string[];
    createdAt: Date;
    updatedAt: Date;
}

const ProductVariantSchema = new Schema({
    name: { type: String, required: true },
    sku: { type: String },
    price: { type: Number, required: true },
    costPrice: { type: Number },
    stockLevel: { type: Number, default: 0 },
    attributes: { type: Schema.Types.Mixed, default: {} },
}, { _id: true });

const ProductSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor' },
        name: { type: String, required: true },
        description: { type: String },
        shortDescription: { type: String },
        type: { type: String, enum: PRODUCT_TYPES, default: 'product' },
        category: { type: String },
        subcategory: { type: String },
        sku: { type: String },
        barcode: { type: String },
        price: { type: Number, required: true },
        costPrice: { type: Number },
        compareAtPrice: { type: Number },
        taxRate: { type: Number },
        unit: { type: String, enum: UNIT_TYPES, default: 'pcs' },
        stockLevel: { type: Number, default: 0 },
        trackInventory: { type: Boolean, default: true },
        allowBackorder: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        isFeatured: { type: Boolean, default: false },
        images: [{ type: String }],
        tags: [{ type: String }],
        variants: [ProductVariantSchema],
        attributes: { type: Schema.Types.Mixed, default: {} },
        // Service-specific fields
        duration: { type: Number },
        bufferTime: { type: Number },
        maxCapacity: { type: Number },
        // Subscription-specific
        recurringInterval: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'] },
        recurringPrice: { type: Number },
        // ONDC
        ondcCategory: { type: String },
        ondcAttributes: { type: Schema.Types.Mixed },
        syncStatus: {
            ondc: { type: String, enum: ['synced', 'pending', 'failed'], default: 'pending' },
            lastSyncedAt: { type: Date },
        },
        reorderLevel: { type: Number, default: 10 },
        lastRestockedAt: { type: Date },
        seoKeywords: [{ type: String }],
    },
    { timestamps: true }
);

// Indexes
ProductSchema.index({ businessId: 1, isActive: 1 });
ProductSchema.index({ businessId: 1, category: 1 });
ProductSchema.index({ businessId: 1, type: 1 });
ProductSchema.index({ sku: 1 }, { sparse: true });
ProductSchema.index({ barcode: 1 }, { sparse: true });
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

export const Product = mongoose.model<IProduct>('Product', ProductSchema);

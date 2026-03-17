/**
 * @swagger
 * components:
 *   schemas:
 *     Coupon:
 *       type: object
 *       required:
 *         - businessId
 *         - code
 *         - type
 *         - value
 *         - validFrom
 *         - validTo
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         code:
 *           type: string
 *         type:
 *           type: string
 *           enum: [percentage, fixed]
 *         value:
 *           type: number
 *         minOrderValue:
 *           type: number
 *         maxDiscount:
 *           type: number
 *         applicability:
 *           type: string
 *           enum: [all, specific_products, specific_categories]
 *         applicableProducts:
 *           type: array
 *           items: { type: string }
 *         applicableCategories:
 *           type: array
 *           items: { type: string }
 *         usageLimit:
 *           type: number
 *         usageCount:
 *           type: number
 *         usagePerCustomer:
 *           type: number
 *         validFrom:
 *           type: string
 *           format: date-time
 *         validTo:
 *           type: string
 *           format: date-time
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ICoupon extends Document {
    businessId: mongoose.Types.ObjectId;
    code: string;
    type: 'percentage' | 'fixed';
    value: number;
    minOrderValue: number;
    maxDiscount?: number;
    applicability: 'all' | 'specific_products' | 'specific_categories';
    applicableProducts?: mongoose.Types.ObjectId[];
    applicableCategories?: string[];
    usageLimit: number;
    usageCount: number;
    usagePerCustomer: number;
    validFrom: Date;
    validTo: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const CouponSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        code: { type: String, required: true, uppercase: true, trim: true },
        type: { type: String, enum: ['percentage', 'fixed'], required: true },
        value: { type: Number, required: true },
        minOrderValue: { type: Number, default: 0 },
        maxDiscount: { type: Number },
        applicability: { 
            type: String, 
            enum: ['all', 'specific_products', 'specific_categories'], 
            default: 'all' 
        },
        applicableProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
        applicableCategories: [{ type: String }],
        usageLimit: { type: Number, default: 0 }, // 0 means unlimited
        usageCount: { type: Number, default: 0 },
        usagePerCustomer: { type: Number, default: 1 },
        validFrom: { type: Date, required: true },
        validTo: { type: Date, required: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

CouponSchema.index({ businessId: 1, code: 1 }, { unique: true });

export const Coupon = mongoose.model<ICoupon>('Coupon', CouponSchema);

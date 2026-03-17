/**
 * @swagger
 * components:
 *   schemas:
 *     GrowthExperiment:
 *       type: object
 *       required:
 *         - businessId
 *         - name
 *         - type
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         name:
 *           type: string
 *         type:
 *           type: string
 *           enum: [coupon, shipping, loyalty, promotion, re-engagement]
 *         status:
 *           type: string
 *           enum: [draft, active, paused, completed, failed]
 *         config:
 *           type: object
 *           properties:
 *             discountPercent: { type: number }
 *             freeShippingThreshold: { type: number }
 *             loyaltyMultiplier: { type: number }
 *             targetSegment: { type: string }
 *             duration: { type: number, description: duration in days }
 *         results:
 *           type: object
 *           properties:
 *             ordersImpacted: { type: number }
 *             revenueGenerated: { type: number }
 *             roi: { type: number }
 *             conversionLift: { type: number }
 *         confidenceScore:
 *           type: number
 *         startedAt:
 *           type: string
 *           format: date-time
 *         completedAt:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IGrowthExperiment extends Document {
    businessId: mongoose.Types.ObjectId;
    name: string;
    type: 'coupon' | 'shipping' | 'loyalty' | 'promotion' | 're-engagement';
    status: 'draft' | 'active' | 'paused' | 'completed' | 'failed';
    config: {
        discountPercent?: number;
        freeShippingThreshold?: number;
        loyaltyMultiplier?: number;
        targetSegment?: string;
        duration: number; // days
    };
    results?: {
        ordersImpacted: number;
        revenueGenerated: number;
        roi: number;
        conversionLift: number;
    };
    confidenceScore: number;
    startedAt?: Date;
    completedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const GrowthExperimentSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        name: { type: String, required: true },
        type: { type: String, enum: ['coupon', 'shipping', 'loyalty', 'promotion', 're-engagement'], required: true },
        status: { type: String, enum: ['draft', 'active', 'paused', 'completed', 'failed'], default: 'draft' },
        config: {
            discountPercent: { type: Number },
            freeShippingThreshold: { type: Number },
            loyaltyMultiplier: { type: Number },
            targetSegment: { type: String },
            duration: { type: Number, default: 7 },
        },
        results: {
            ordersImpacted: { type: Number },
            revenueGenerated: { type: Number },
            roi: { type: Number },
            conversionLift: { type: Number },
        },
        confidenceScore: { type: Number, default: 50 },
        startedAt: { type: Date },
        completedAt: { type: Date },
    },
    { timestamps: true }
);

GrowthExperimentSchema.index({ businessId: 1, status: 1 });

export const GrowthExperiment = mongoose.model<IGrowthExperiment>('GrowthExperiment', GrowthExperimentSchema);

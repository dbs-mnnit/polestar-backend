/**
 * @swagger
 * components:
 *   schemas:
 *     LoyaltyHistory:
 *       type: object
 *       properties:
 *         points: { type: number }
 *         reason: { type: string }
 *         date: { type: string, format: date-time }
 *     Loyalty:
 *       type: object
 *       required:
 *         - businessId
 *         - customerId
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         points:
 *           type: number
 *         tier:
 *           type: string
 *           enum: [bronze, silver, gold, platinum]
 *         history:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/LoyaltyHistory'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ILoyalty extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    points: number;
    tier: 'bronze' | 'silver' | 'gold' | 'platinum';
    history: {
        points: number;
        reason: string;
        date: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const LoyaltySchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
        points: { type: Number, default: 0 },
        tier: { type: String, enum: ['bronze', 'silver', 'gold', 'platinum'], default: 'bronze' },
        history: [
            {
                points: { type: Number, required: true },
                reason: { type: String, required: true },
                date: { type: Date, default: Date.now },
            },
        ],
    },
    { timestamps: true }
);

LoyaltySchema.index({ businessId: 1, customerId: 1 }, { unique: true });

export const Loyalty = mongoose.model<ILoyalty>('Loyalty', LoyaltySchema);

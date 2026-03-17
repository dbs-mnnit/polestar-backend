/**
 * @swagger
 * components:
 *   schemas:
 *     Customer:
 *       type: object
 *       required:
 *         - businessId
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         phone:
 *           type: string
 *         countryCode:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         gender:
 *           type: string
 *         birthday:
 *           type: string
 *           format: date
 *         anniversary:
 *           type: string
 *           format: date
 *         lastPurchaseDate:
 *           type: string
 *           format: date-time
 *         businessId:
 *           type: string
 *         loyaltyPoints:
 *           type: number
 *         totalPointsEarned:
 *           type: number
 *         tier:
 *           type: string
 *           enum: [bronze, silver, gold, platinum]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
    name?: string;
    phone?: string;
    countryCode?: string;
    email?: string;
    gender?: string;
    birthday?: Date;
    anniversary?: Date;
    lastPurchaseDate?: Date;
    businessId: mongoose.Types.ObjectId;
    loyaltyPoints: number;
    totalPointsEarned: number;
    tier: 'bronze' | 'silver' | 'gold' | 'platinum';
    createdAt: Date;
    updatedAt: Date;
}

const CustomerSchema: Schema = new Schema(
    {
        name: { type: String },
        phone: { type: String },
        countryCode: { type: String },
        email: { type: String },
        gender: { type: String },
        birthday: { type: Date },
        anniversary: { type: Date },
        lastPurchaseDate: { type: Date },
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        loyaltyPoints: { type: Number, default: 0 },
        totalPointsEarned: { type: Number, default: 0 },
        tier: { 
            type: String, 
            enum: ['bronze', 'silver', 'gold', 'platinum'], 
            default: 'bronze' 
        },
    },
    { timestamps: true }
);

// Indexes mapping to "businessId, phone, email" requirements
CustomerSchema.index({ businessId: 1 });
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ email: 1 });

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);

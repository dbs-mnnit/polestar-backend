/**
 * @swagger
 * components:
 *   schemas:
 *     Billing:
 *       type: object
 *       required:
 *         - businessId
 *         - amount
 *         - type
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         amount:
 *           type: number
 *         currency:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, paid, failed]
 *         type:
 *           type: string
 *           enum: [subscription, credits]
 *         paymentMethod:
 *           type: string
 *         transactionId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IBilling extends Document {
    businessId: mongoose.Types.ObjectId;
    amount: number;
    currency: string;
    status: 'pending' | 'paid' | 'failed';
    type: 'subscription' | 'credits';
    paymentMethod?: string;
    transactionId?: string;
    createdAt: Date;
    updatedAt: Date;
}

const BillingSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
        type: { type: String, enum: ['subscription', 'credits'], required: true },
        paymentMethod: { type: String },
        transactionId: { type: String },
    },
    { timestamps: true }
);

export const Billing = mongoose.model<IBilling>('Billing', BillingSchema);

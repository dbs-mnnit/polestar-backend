/**
 * @swagger
 * components:
 *   schemas:
 *     Subscription:
 *       type: object
 *       required:
 *         - businessId
 *         - plan
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         plan:
 *           type: string
 *           enum: [free, starter, pro, enterprise]
 *         status:
 *           type: string
 *           enum: [active, canceled, past_due]
 *         startedAt:
 *           type: string
 *           format: date-time
 *         expiresAt:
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

export interface ISubscription extends Document {
    businessId: mongoose.Types.ObjectId;
    plan: 'free' | 'starter' | 'pro' | 'enterprise';
    status: 'active' | 'canceled' | 'past_due';
    startedAt: Date;
    expiresAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const SubscriptionSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, unique: true },
        plan: { type: String, enum: ['free', 'starter', 'pro', 'enterprise'], default: 'free' },
        status: { type: String, enum: ['active', 'canceled', 'past_due'], default: 'active' },
        startedAt: { type: Date, default: Date.now },
        expiresAt: { type: Date },
    },
    { timestamps: true }
);

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);

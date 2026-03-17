/**
 * @swagger
 * components:
 *   schemas:
 *     Review:
 *       type: object
 *       required:
 *         - businessId
 *         - customerName
 *         - rating
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         orderId:
 *           type: string
 *         customerName:
 *           type: string
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *         text:
 *           type: string
 *         sentiment:
 *           type: string
 *           enum: [positive, neutral, negative]
 *         reply:
 *           type: string
 *         repliedAt:
 *           type: string
 *           format: date-time
 *         source:
 *           type: string
 *           enum: [auto, manual, google, whatsapp]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId?: mongoose.Types.ObjectId;
    orderId?: mongoose.Types.ObjectId;
    customerName: string;
    rating: number;
    text?: string;
    sentiment?: 'positive' | 'neutral' | 'negative';
    reply?: string;
    repliedAt?: Date;
    source: 'auto' | 'manual' | 'google' | 'whatsapp';
    createdAt: Date;
    updatedAt: Date;
}

const ReviewSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
        orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
        customerName: { type: String, required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        text: { type: String },
        sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] },
        reply: { type: String },
        repliedAt: { type: Date },
        source: { type: String, enum: ['auto', 'manual', 'google', 'whatsapp'], default: 'manual' },
    },
    { timestamps: true }
);

ReviewSchema.index({ businessId: 1, createdAt: -1 });
ReviewSchema.index({ businessId: 1, rating: 1 });

export const Review = mongoose.model<IReview>('Review', ReviewSchema);

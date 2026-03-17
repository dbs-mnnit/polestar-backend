/**
 * @swagger
 * components:
 *   schemas:
 *     Segment:
 *       type: object
 *       required:
 *         - businessId
 *         - name
 *         - filters
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         filters:
 *           type: object
 *         customerCount:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ISegment extends Document {
    businessId: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    filters: Record<string, any>;
    customerCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const SegmentSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        name: { type: String, required: true },
        description: { type: String },
        filters: { type: Object, required: true },
        customerCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export const Segment = mongoose.model<ISegment>('Segment', SegmentSchema);

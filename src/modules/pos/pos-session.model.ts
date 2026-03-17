/**
 * @swagger
 * components:
 *   schemas:
 *     POSSession:
 *       type: object
 *       required:
 *         - businessId
 *         - staffId
 *         - openingBalance
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         staffId:
 *           type: string
 *         status:
 *           type: string
 *           enum: [open, closed]
 *         openingBalance:
 *           type: number
 *         closingBalance:
 *           type: number
 *         cashExpected:
 *           type: number
 *         cashActual:
 *           type: number
 *         mismatchReason:
 *           type: string
 *         openedAt:
 *           type: string
 *           format: date-time
 *         closedAt:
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

export interface IPOSSession extends Document {
    businessId: mongoose.Types.ObjectId;
    staffId: mongoose.Types.ObjectId;
    status: 'open' | 'closed';
    openingBalance: number;
    closingBalance?: number;
    cashExpected?: number;
    cashActual?: number;
    mismatchReason?: string;
    openedAt: Date;
    closedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const POSSessionSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        staffId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        status: { type: String, enum: ['open', 'closed'], default: 'open' },
        openingBalance: { type: Number, required: true },
        closingBalance: { type: Number },
        cashExpected: { type: Number },
        cashActual: { type: Number },
        mismatchReason: { type: String },
        openedAt: { type: Date, default: Date.now },
        closedAt: { type: Date },
    },
    { timestamps: true }
);

POSSessionSchema.index({ businessId: 1, staffId: 1, status: 1 });

export const POSSession = mongoose.model<IPOSSession>('POSSession', POSSessionSchema);

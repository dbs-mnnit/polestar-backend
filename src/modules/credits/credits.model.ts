/**
 * @swagger
 * components:
 *   schemas:
 *     CreditsWallet:
 *       type: object
 *       required:
 *         - businessId
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         balance:
 *           type: number
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreditsTransaction:
 *       type: object
 *       required:
 *         - businessId
 *         - type
 *         - amount
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         type:
 *           type: string
 *           enum: [purchase, usage, refund]
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ICreditsWallet extends Document {
    businessId: mongoose.Types.ObjectId;
    balance: number;
    updatedAt: Date;
}

const CreditsWalletSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, unique: true },
        balance: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export const CreditsWallet = mongoose.model<ICreditsWallet>('CreditsWallet', CreditsWalletSchema);

export interface ICreditsTransaction extends Document {
    businessId: mongoose.Types.ObjectId;
    type: 'purchase' | 'usage' | 'refund';
    amount: number;
    description: string;
    createdAt: Date;
}

const CreditsTransactionSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        type: { type: String, enum: ['purchase', 'usage', 'refund'], required: true },
        amount: { type: Number, required: true },
        description: { type: String },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

CreditsTransactionSchema.index({ businessId: 1, createdAt: -1 });
export const CreditsTransaction = mongoose.model<ICreditsTransaction>('CreditsTransaction', CreditsTransactionSchema);

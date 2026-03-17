/**
 * @swagger
 * components:
 *   schemas:
 *     Receivable:
 *       type: object
 *       required:
 *         - businessId
 *         - customerId
 *         - invoiceNumber
 *         - amount
 *         - balanceDue
 *         - dueDate
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         invoiceNumber:
 *           type: string
 *         amount:
 *           type: number
 *         balanceDue:
 *           type: number
 *         currency:
 *           type: string
 *         dueDate:
 *           type: string
 *           format: date
 *         promisedDate:
 *           type: string
 *           format: date
 *         collectionDate:
 *           type: string
 *           format: date
 *         status:
 *           type: string
 *           enum: [pending, partially_paid, paid, disputed, cancelled]
 *         disputeReason:
 *           type: string
 *         reminderCount:
 *           type: number
 *         lastReminderSentAt:
 *           type: string
 *           format: date-time
 *         notes:
 *           type: array
 *           items:
 *             type: string
 *         customerBehaviorScore:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IReceivable extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    invoiceNumber: string;
    amount: number;
    balanceDue: number;
    currency: string;
    dueDate: Date;
    promisedDate?: Date;
    collectionDate?: Date;
    status: 'pending' | 'partially_paid' | 'paid' | 'disputed' | 'cancelled';
    disputeReason?: string;
    reminderCount: number;
    lastReminderSentAt?: Date;
    notes?: string[];
    customerBehaviorScore?: number; // 0-100 score based on payment history
    createdAt: Date;
    updatedAt: Date;
}

const ReceivableSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
        invoiceNumber: { type: String, required: true },
        amount: { type: Number, required: true },
        balanceDue: { type: Number, required: true },
        currency: { type: String, default: 'INR' },
        dueDate: { type: Date, required: true },
        promisedDate: { type: Date },
        collectionDate: { type: Date },
        status: {
            type: String,
            enum: ['pending', 'partially_paid', 'paid', 'disputed', 'cancelled'],
            default: 'pending',
        },
        disputeReason: { type: String },
        reminderCount: { type: Number, default: 0 },
        lastReminderSentAt: { type: Date },
        notes: [{ type: String }],
        customerBehaviorScore: { type: Number, min: 0, max: 100 },
    },
    { timestamps: true }
);

// Indexes for performance
ReceivableSchema.index({ businessId: 1, status: 1 });
ReceivableSchema.index({ businessId: 1, dueDate: 1 });
ReceivableSchema.index({ customerId: 1 });
ReceivableSchema.index({ invoiceNumber: 1 }, { unique: true });

export const Receivable = mongoose.model<IReceivable>('Receivable', ReceivableSchema);

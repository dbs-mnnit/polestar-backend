/**
 * @swagger
 * components:
 *   schemas:
 *     Expense:
 *       type: object
 *       required:
 *         - businessId
 *         - category
 *         - amount
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         category:
 *           type: string
 *           description: e.g., rent, salary, marketing, utilities
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         date:
 *           type: string
 *           format: date
 *         status:
 *           type: string
 *           enum: [paid, pending]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense extends Document {
    businessId: mongoose.Types.ObjectId;
    category: string; // e.g., 'rent', 'salary', 'marketing', 'utilities'
    amount: number;
    description?: string;
    date: Date;
    status: 'paid' | 'pending';
    createdAt: Date;
    updatedAt: Date;
}

const ExpenseSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        category: { type: String, required: true },
        amount: { type: Number, required: true },
        description: { type: String },
        date: { type: Date, default: Date.now },
        status: { type: String, enum: ['paid', 'pending'], default: 'paid' },
    },
    { timestamps: true }
);

ExpenseSchema.index({ businessId: 1, date: -1 });

export const Expense = mongoose.model<IExpense>('Expense', ExpenseSchema);

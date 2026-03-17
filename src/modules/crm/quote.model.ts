/**
 * @swagger
 * components:
 *   schemas:
 *     QuoteItem:
 *       type: object
 *       required:
 *         - productId
 *         - name
 *         - quantity
 *         - price
 *       properties:
 *         productId:
 *           type: string
 *         name:
 *           type: string
 *         quantity:
 *           type: number
 *         price:
 *           type: number
 *     Quote:
 *       type: object
 *       required:
 *         - businessId
 *         - leadId
 *         - quoteNumber
 *         - items
 *         - totalAmount
 *         - validUntil
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         leadId:
 *           type: string
 *         quoteNumber:
 *           type: string
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/QuoteItem'
 *         totalAmount:
 *           type: number
 *         status:
 *           type: string
 *           enum: [draft, sent, accepted, expired, converted]
 *         validUntil:
 *           type: string
 *           format: date-time
 *         notes:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IQuoteItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    quantity: number;
    price: number;
}

export interface IQuote extends Document {
    businessId: mongoose.Types.ObjectId;
    leadId: mongoose.Types.ObjectId;
    quoteNumber: string;
    items: IQuoteItem[];
    totalAmount: number;
    status: 'draft' | 'sent' | 'accepted' | 'expired' | 'converted';
    validUntil: Date;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const QuoteSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true },
        quoteNumber: { type: String, required: true, unique: true },
        items: [
            {
                productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
                name: { type: String, required: true },
                quantity: { type: Number, required: true },
                price: { type: Number, required: true },
            },
        ],
        totalAmount: { type: Number, required: true },
        status: { type: String, enum: ['draft', 'sent', 'accepted', 'expired', 'converted'], default: 'draft' },
        validUntil: { type: Date, required: true },
        notes: { type: String },
    },
    { timestamps: true }
);

QuoteSchema.index({ businessId: 1, quoteNumber: 1 });
QuoteSchema.index({ leadId: 1 });

export const Quote = mongoose.model<IQuote>('Quote', QuoteSchema);

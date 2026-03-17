/**
 * @swagger
 * components:
 *   schemas:
 *     PurchaseOrderItem:
 *       type: object
 *       required:
 *         - productId
 *         - name
 *         - quantity
 *         - unitPrice
 *         - totalPrice
 *       properties:
 *         productId:
 *           type: string
 *         name:
 *           type: string
 *         quantity:
 *           type: number
 *         unitPrice:
 *           type: number
 *         totalPrice:
 *           type: number
 *     PurchaseOrder:
 *       type: object
 *       required:
 *         - businessId
 *         - vendorId
 *         - orderNumber
 *         - items
 *         - subTotal
 *         - totalAmount
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         vendorId:
 *           type: string
 *         orderNumber:
 *           type: string
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PurchaseOrderItem'
 *         subTotal:
 *           type: number
 *         taxAmount:
 *           type: number
 *         totalAmount:
 *           type: number
 *         status:
 *           type: string
 *           enum: [draft, sent, partially_received, received, cancelled]
 *         expectedDeliveryDate:
 *           type: string
 *           format: date-time
 *         actualDeliveryDate:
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

export interface IPurchaseOrderItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface IPurchaseOrder extends Document {
    businessId: mongoose.Types.ObjectId;
    vendorId: mongoose.Types.ObjectId;
    orderNumber: string;
    items: IPurchaseOrderItem[];
    subTotal: number;
    taxAmount: number;
    totalAmount: number;
    status: 'draft' | 'sent' | 'partially_received' | 'received' | 'cancelled';
    expectedDeliveryDate?: Date;
    actualDeliveryDate?: Date;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const PurchaseOrderSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
        orderNumber: { type: String, required: true },
        items: [
            {
                productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
                name: { type: String, required: true },
                quantity: { type: Number, required: true },
                unitPrice: { type: Number, required: true },
                totalPrice: { type: Number, required: true },
            },
        ],
        subTotal: { type: Number, required: true },
        taxAmount: { type: Number, default: 0 },
        totalAmount: { type: Number, required: true },
        status: { 
            type: String, 
            enum: ['draft', 'sent', 'partially_received', 'received', 'cancelled'], 
            default: 'draft' 
        },
        expectedDeliveryDate: { type: Date },
        actualDeliveryDate: { type: Date },
        notes: { type: String },
    },
    { timestamps: true }
);

PurchaseOrderSchema.index({ businessId: 1, orderNumber: 1 }, { unique: true });
PurchaseOrderSchema.index({ businessId: 1, vendorId: 1 });
PurchaseOrderSchema.index({ status: 1 });

export const PurchaseOrder = mongoose.model<IPurchaseOrder>('PurchaseOrder', PurchaseOrderSchema);

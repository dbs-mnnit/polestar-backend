/**
 * @swagger
 * components:
 *   schemas:
 *     OrderItem:
 *       type: object
 *       required:
 *         - name
 *         - quantity
 *         - price
 *       properties:
 *         productId: { type: string }
 *         name: { type: string }
 *         quantity: { type: number }
 *         price: { type: number }
 *     Order:
 *       type: object
 *       required:
 *         - businessId
 *         - orderNumber
 *         - items
 *         - totalAmount
 *         - subTotal
 *         - customerDetails
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         orderNumber:
 *           type: string
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *         totalAmount:
 *           type: number
 *         paymentStatus:
 *           type: string
 *           enum: [pending, paid, failed]
 *         paymentId:
 *           type: string
 *         deliveryStatus:
 *           type: string
 *           enum: [pending, shipped, delivered, cancelled]
 *         customerDetails:
 *           type: object
 *           required: [name, email, phone]
 *           properties:
 *             name: { type: string }
 *             email: { type: string, format: email }
 *             phone: { type: string }
 *             address: { type: string }
 *         source:
 *           type: string
 *           enum: [online, pos]
 *         staffId:
 *           type: string
 *         posSessionId:
 *           type: string
 *         appliedCoupon:
 *           type: string
 *         discountAmount:
 *           type: number
 *         subTotal:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    quantity: number;
    price: number;
}

export interface IOrder extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId?: mongoose.Types.ObjectId;
    orderNumber: string;
    items: IOrderItem[];
    totalAmount: number;
    paymentStatus: 'pending' | 'paid' | 'failed';
    paymentId?: string; // Razorpay/Stripe ID
    deliveryStatus: 'pending' | 'shipped' | 'delivered' | 'cancelled';
    customerDetails: {
        name: string;
        email: string;
        phone: string;
        address?: string;
    };
    source: 'online' | 'pos';
    staffId?: mongoose.Types.ObjectId;
    posSessionId?: mongoose.Types.ObjectId;
    appliedCoupon?: mongoose.Types.ObjectId;
    discountAmount: number;
    subTotal: number;
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
        orderNumber: { type: String, required: true, unique: true },
        items: [
            {
                productId: { type: Schema.Types.ObjectId, ref: 'Product' },
                name: { type: String, required: true },
                quantity: { type: Number, required: true },
                price: { type: Number, required: true },
            },
        ],
        totalAmount: { type: Number, required: true },
        paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
        paymentId: { type: String },
        deliveryStatus: { type: String, enum: ['pending', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
        customerDetails: {
            name: { type: String, required: true },
            email: { type: String, required: true },
            phone: { type: String, required: true },
            address: { type: String },
        },
        source: { type: String, enum: ['online', 'pos'], default: 'online' },
        staffId: { type: Schema.Types.ObjectId, ref: 'User' },
        posSessionId: { type: Schema.Types.ObjectId, ref: 'POSSession' },
        appliedCoupon: { type: Schema.Types.ObjectId, ref: 'Coupon' },
        discountAmount: { type: Number, default: 0 },
        subTotal: { type: Number, required: true },
    },
    { timestamps: true }
);

OrderSchema.index({ businessId: 1, orderNumber: 1 });

export const Order = mongoose.model<IOrder>('Order', OrderSchema);

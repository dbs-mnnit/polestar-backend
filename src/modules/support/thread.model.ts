/**
 * @swagger
 * components:
 *   schemas:
 *     ChatMessage:
 *       type: object
 *       required:
 *         - role
 *         - content
 *       properties:
 *         role:
 *           type: string
 *           enum: [user, model]
 *         content:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 *     ChatThread:
 *       type: object
 *       required:
 *         - businessId
 *         - messages
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         externalId:
 *           type: string
 *         messages:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ChatMessage'
 *         status:
 *           type: string
 *           enum: [active, closed]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IChatMessage {
    role: 'user' | 'model';
    content: string;
    timestamp: Date;
}

export interface IChatThread extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId?: mongoose.Types.ObjectId; // Optional: can be an anonymous visitor
    externalId?: string; // ID from external platforms (WhatsApp/Site)
    messages: IChatMessage[];
    status: 'active' | 'closed';
    createdAt: Date;
    updatedAt: Date;
}

const ChatThreadSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
        externalId: { type: String },
        messages: [
            {
                role: { type: String, enum: ['user', 'model'], required: true },
                content: { type: String, required: true },
                timestamp: { type: Date, default: Date.now },
            },
        ],
        status: { type: String, enum: ['active', 'closed'], default: 'active' },
    },
    { timestamps: true }
);

ChatThreadSchema.index({ businessId: 1, externalId: 1 });

export const ChatThread = mongoose.model<IChatThread>('ChatThread', ChatThreadSchema);

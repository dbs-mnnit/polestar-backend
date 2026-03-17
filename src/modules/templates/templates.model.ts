/**
 * @swagger
 * components:
 *   schemas:
 *     Template:
 *       type: object
 *       required:
 *         - name
 *         - content
 *         - category
 *         - type
 *         - businessId
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         content:
 *           type: string
 *         category:
 *           type: string
 *         type:
 *           type: string
 *           enum: [email, sms, whatsapp]
 *         businessId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ITemplate extends Document {
    name: string;
    content: string;
    category: string;
    type: 'email' | 'sms' | 'whatsapp';
    businessId: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const TemplateSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        content: { type: String, required: true },
        category: { type: String, required: true },
        type: { type: String, enum: ['email', 'sms', 'whatsapp'], required: true },
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    },
    { timestamps: true }
);

export const Template = mongoose.model<ITemplate>('Template', TemplateSchema);

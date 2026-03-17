/**
 * @swagger
 * components:
 *   schemas:
 *     Vendor:
 *       type: object
 *       required:
 *         - name
 *         - category
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         name:
 *           type: string
 *         contactPerson:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         phone:
 *           type: string
 *         address:
 *           type: string
 *         category:
 *           type: string
 *         tags:
 *           type: array
 *           items: { type: string }
 *         performanceRating:
 *           type: number
 *           minimum: 0
 *           maximum: 5
 *         leadTimeDays:
 *           type: number
 *         preferredContactMethod:
 *           type: string
 *           enum: [email, whatsapp, sms]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IVendor extends Document {
    businessId: mongoose.Types.ObjectId;
    name: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address?: string;
    category: string; // e.g., 'raw materials', 'logistics'
    tags?: string[];
    performanceRating?: number; // 0-5
    leadTimeDays?: number;
    preferredContactMethod?: 'email' | 'whatsapp' | 'sms';
    createdAt: Date;
    updatedAt: Date;
}

const VendorSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        name: { type: String, required: true },
        contactPerson: { type: String },
        email: { type: String },
        phone: { type: String },
        address: { type: String },
        category: { type: String, required: true },
        tags: [{ type: String }],
        performanceRating: { type: Number, default: 5, min: 0, max: 5 },
        leadTimeDays: { type: Number, default: 3 },
        preferredContactMethod: { 
            type: String, 
            enum: ['email', 'whatsapp', 'sms'], 
            default: 'email' 
        },
    },
    { timestamps: true }
);

VendorSchema.index({ businessId: 1, name: 1 });

export const Vendor = mongoose.model<IVendor>('Vendor', VendorSchema);

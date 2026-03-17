/**
 * @swagger
 * components:
 *   schemas:
 *     Lead:
 *       type: object
 *       required:
 *         - businessId
 *         - name
 *         - phone
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         phone:
 *           type: string
 *         source:
 *           type: string
 *           enum: [whatsapp, walk-in, website, other]
 *         status:
 *           type: string
 *           enum: [new, contacted, qualified, lost, converted]
 *         notes:
 *           type: string
 *         assignedTo:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ILead extends Document {
    businessId: mongoose.Types.ObjectId;
    name: string;
    email?: string;
    phone: string;
    source: 'whatsapp' | 'walk-in' | 'website' | 'other';
    status: 'new' | 'contacted' | 'qualified' | 'lost' | 'converted';
    notes?: string;
    assignedTo?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const LeadSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        name: { type: String, required: true },
        email: { type: String },
        phone: { type: String, required: true },
        source: { type: String, enum: ['whatsapp', 'walk-in', 'website', 'other'], default: 'other' },
        status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost', 'converted'], default: 'new' },
        notes: { type: String },
        assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);

LeadSchema.index({ businessId: 1, status: 1 });
LeadSchema.index({ businessId: 1, phone: 1 });

export const Lead = mongoose.model<ILead>('Lead', LeadSchema);

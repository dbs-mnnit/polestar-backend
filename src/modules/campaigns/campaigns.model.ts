/**
 * @swagger
 * components:
 *   schemas:
 *     Campaign:
 *       type: object
 *       required:
 *         - name
 *         - businessId
 *         - channel
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         businessId:
 *           type: string
 *         channel:
 *           type: string
 *           enum: [email, sms, whatsapp]
 *         designId:
 *           type: string
 *         status:
 *           type: string
 *           enum: [draft, scheduled, processing, completed, failed]
 *         audienceSize:
 *           type: number
 *         scheduledAt:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaign extends Document {
    name: string;
    businessId: mongoose.Types.ObjectId;
    channel: 'email' | 'sms' | 'whatsapp';
    designId?: string; // HTML Template ID or Message Body
    status: 'draft' | 'scheduled' | 'processing' | 'completed' | 'failed';
    audienceSize: number;
    scheduledAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const CampaignSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        channel: { type: String, enum: ['email', 'sms', 'whatsapp'], required: true },
        designId: { type: String },
        status: {
            type: String,
            enum: ['draft', 'scheduled', 'processing', 'completed', 'failed'],
            default: 'draft',
        },
        audienceSize: { type: Number, default: 0 },
        scheduledAt: { type: Date },
    },
    { timestamps: true }
);

// Indexes
CampaignSchema.index({ businessId: 1 });
CampaignSchema.index({ status: 1 });
CampaignSchema.index({ scheduledAt: 1 });

export const Campaign = mongoose.model<ICampaign>('Campaign', CampaignSchema);

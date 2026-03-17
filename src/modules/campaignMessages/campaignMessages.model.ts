import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignMessage extends Document {
    campaignId: mongoose.Types.ObjectId;
    businessId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    channel: 'email' | 'sms' | 'whatsapp';
    status: 'pending' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'failed';
    providerMessageId?: string;
    sentAt?: Date;
    deliveredAt?: Date;
    openedAt?: Date;
    clickedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const CampaignMessageSchema: Schema = new Schema(
    {
        campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
        channel: { type: String, enum: ['email', 'sms', 'whatsapp'], required: true },
        status: {
            type: String,
            enum: ['pending', 'sent', 'delivered', 'opened', 'clicked', 'failed'],
            default: 'pending',
        },
        providerMessageId: { type: String },
        sentAt: { type: Date },
        deliveredAt: { type: Date },
        openedAt: { type: Date },
        clickedAt: { type: Date },
    },
    { timestamps: true }
);

// High scale queries require perfect composite indexing.
CampaignMessageSchema.index({ campaignId: 1 });
CampaignMessageSchema.index({ customerId: 1 });
CampaignMessageSchema.index({ status: 1 });

export const CampaignMessage = mongoose.model<ICampaignMessage>('CampaignMessage', CampaignMessageSchema);

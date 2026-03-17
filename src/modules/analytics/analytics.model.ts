/**
 * @swagger
 * components:
 *   schemas:
 *     CampaignAnalytics:
 *       type: object
 *       required:
 *         - campaignId
 *       properties:
 *         id:
 *           type: string
 *         campaignId:
 *           type: string
 *         sent:
 *           type: number
 *         delivered:
 *           type: number
 *         opened:
 *           type: number
 *         clicked:
 *           type: number
 *         failed:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignAnalytics extends Document {
    campaignId: mongoose.Types.ObjectId;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    failed: number;
    createdAt: Date;
    updatedAt: Date;
}

const CampaignAnalyticsSchema: Schema = new Schema(
    {
        campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, unique: true },
        sent: { type: Number, default: 0 },
        delivered: { type: Number, default: 0 },
        opened: { type: Number, default: 0 },
        clicked: { type: Number, default: 0 },
        failed: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// Optimize retrieval per campaign overview.
export const CampaignAnalytics = mongoose.model<ICampaignAnalytics>('CampaignAnalytics', CampaignAnalyticsSchema);

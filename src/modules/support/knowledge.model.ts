/**
 * @swagger
 * components:
 *   schemas:
 *     KnowledgeBase:
 *       type: object
 *       required:
 *         - businessId
 *         - title
 *         - content
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         title:
 *           type: string
 *         content:
 *           type: string
 *         sourceType:
 *           type: string
 *           enum: [manual, file, url]
 *         sourceUrl:
 *           type: string
 *         tags:
 *           type: array
 *           items: { type: string }
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IKnowledgeBase extends Document {
    businessId: mongoose.Types.ObjectId;
    title: string;
    content: string;
    sourceType: 'manual' | 'file' | 'url';
    sourceUrl?: string;
    tags?: string[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const KnowledgeBaseSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        title: { type: String, required: true },
        content: { type: String, required: true },
        sourceType: { type: String, enum: ['manual', 'file', 'url'], default: 'manual' },
        sourceUrl: { type: String },
        tags: [{ type: String }],
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

KnowledgeBaseSchema.index({ businessId: 1, title: 'text', content: 'text' });

export const KnowledgeBase = mongoose.model<IKnowledgeBase>('KnowledgeBase', KnowledgeBaseSchema);

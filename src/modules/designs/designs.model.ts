/**
 * @swagger
 * components:
 *   schemas:
 *     Design:
 *       type: object
 *       required:
 *         - name
 *         - json
 *         - html
 *         - businessId
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         json:
 *           type: string
 *           description: UI editor state as JSON string
 *         html:
 *           type: string
 *           description: Rendered HTML for marketing emails/SMS
 *         businessId:
 *           type: string
 *         thumbnailUrl:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IDesign extends Document {
    name: string;
    json: string; // The UI-editor state
    html: string; // The rendered output
    businessId: mongoose.Types.ObjectId;
    thumbnailUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

const DesignSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        json: { type: String, required: true },
        html: { type: String, required: true },
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        thumbnailUrl: { type: String },
    },
    { timestamps: true }
);

export const Design = mongoose.model<IDesign>('Design', DesignSchema);

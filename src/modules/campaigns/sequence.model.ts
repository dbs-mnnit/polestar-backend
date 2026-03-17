/**
 * @swagger
 * components:
 *   schemas:
 *     SequenceStep:
 *       type: object
 *       properties:
 *         channel:
 *           type: string
 *           enum: [email, sms, whatsapp]
 *         designId:
 *           type: string
 *         delayDays:
 *           type: number
 *     Sequence:
 *       type: object
 *       required:
 *         - businessId
 *         - name
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         name:
 *           type: string
 *         trigger:
 *           type: string
 *           enum: [new_customer, manual]
 *         steps:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SequenceStep'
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

export interface ISequenceStep {
    channel: 'email' | 'sms' | 'whatsapp';
    designId: string;
    delayDays: number;
}

export interface ISequence extends Document {
    businessId: mongoose.Types.ObjectId;
    name: string;
    trigger: 'new_customer' | 'manual';
    steps: ISequenceStep[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const SequenceSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        name: { type: String, required: true },
        trigger: { type: String, enum: ['new_customer', 'manual'], default: 'manual' },
        steps: [
            {
                channel: { type: String, enum: ['email', 'sms', 'whatsapp'], required: true },
                designId: { type: String, required: true },
                delayDays: { type: Number, default: 0 },
            }
        ],
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export const Sequence = mongoose.model<ISequence>('Sequence', SequenceSchema);

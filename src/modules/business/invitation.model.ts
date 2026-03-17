/**
 * @swagger
 * components:
 *   schemas:
 *     Invitation:
 *       type: object
 *       required:
 *         - businessId
 *         - email
 *         - role
 *         - token
 *         - expiresAt
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         role:
 *           type: string
 *           enum: [admin, staff, designer, analyst]
 *         token:
 *           type: string
 *         expiresAt:
 *           type: string
 *           format: date-time
 *         status:
 *           type: string
 *           enum: [pending, accepted, expired]
 *         createdAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IInvitation extends Document {
    businessId: mongoose.Types.ObjectId;
    email: string;
    role: 'admin' | 'staff' | 'designer' | 'analyst';
    token: string;
    expiresAt: Date;
    status: 'pending' | 'accepted' | 'expired';
    createdAt: Date;
}

const InvitationSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        email: { type: String, required: true },
        role: { type: String, enum: ['admin', 'staff', 'designer', 'analyst'], required: true },
        token: { type: String, required: true, unique: true },
        expiresAt: { type: Date, required: true },
        status: { type: String, enum: ['pending', 'accepted', 'expired'], default: 'pending' },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

export const Invitation = mongoose.model<IInvitation>('Invitation', InvitationSchema);

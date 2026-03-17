/**
 * @swagger
 * components:
 *   schemas:
 *     Appointment:
 *       type: object
 *       required:
 *         - businessId
 *         - customerId
 *         - serviceId
 *         - scheduledAt
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         staffId:
 *           type: string
 *         serviceId:
 *           type: string
 *         scheduledAt:
 *           type: string
 *           format: date-time
 *         durationMinutes:
 *           type: number
 *         status:
 *           type: string
 *           enum: [requested, confirmed, in_progress, completed, no-show, cancelled]
 *         slotId:
 *           type: string
 *         jobCardId:
 *           type: string
 *         notes:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IAppointment extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    staffId?: mongoose.Types.ObjectId;
    serviceId: mongoose.Types.ObjectId;
    scheduledAt: Date;
    durationMinutes: number;
    status: 'requested' | 'confirmed' | 'in_progress' | 'completed' | 'no-show' | 'cancelled';
    slotId?: mongoose.Types.ObjectId; // Reference to specific slot in ServiceSlot
    jobCardId?: mongoose.Types.ObjectId;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const AppointmentSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
        staffId: { type: Schema.Types.ObjectId, ref: 'User' },
        serviceId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        scheduledAt: { type: Date, required: true },
        durationMinutes: { type: Number, default: 30 },
        status: { 
            type: String, 
            enum: ['requested', 'confirmed', 'in_progress', 'completed', 'no-show', 'cancelled'], 
            default: 'requested' 
        },
        slotId: { type: Schema.Types.ObjectId },
        jobCardId: { type: Schema.Types.ObjectId, ref: 'JobCard' },
        notes: { type: String },
    },
    { timestamps: true }
);

AppointmentSchema.index({ businessId: 1, scheduledAt: 1 });

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);

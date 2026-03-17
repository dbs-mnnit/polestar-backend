/**
 * @swagger
 * components:
 *   schemas:
 *     JobCardStage:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           enum: [received, diagnosis, work-in-progress, qa, ready]
 *         completedAt:
 *           type: string
 *           format: date-time
 *     JobCard:
 *       type: object
 *       required:
 *         - businessId
 *         - customerId
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         customerId:
 *           type: string
 *         appointmentId:
 *           type: string
 *         vehicleDetails:
 *           type: string
 *         complaints:
 *           type: array
 *           items: { type: string }
 *         stages:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/JobCardStage'
 *         currentStage:
 *           type: string
 *         estimatedCost:
 *           type: number
 *         laborCharges:
 *           type: number
 *         items:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               itemId: { type: string }
 *               name: { type: string }
 *               quantity: { type: number }
 *               price: { type: number }
 *         totalAmount:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IJobCard extends Document {
    businessId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    appointmentId?: mongoose.Types.ObjectId;
    vehicleDetails?: string; // Or equipment details
    complaints: string[];
    stages: {
        name: 'received' | 'diagnosis' | 'work-in-progress' | 'qa' | 'ready';
        completedAt?: Date;
    }[];
    currentStage: string;
    estimatedCost?: number;
    laborCharges?: number;
    items: {
        itemId: mongoose.Types.ObjectId;
        name: string;
        quantity: number;
        price: number;
    }[];
    totalAmount?: number;
    createdAt: Date;
    updatedAt: Date;
}

const JobCardSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
        appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment' },
        vehicleDetails: { type: String },
        complaints: [{ type: String }],
        stages: [
            {
                name: { type: String, enum: ['received', 'diagnosis', 'work-in-progress', 'qa', 'ready'] },
                completedAt: { type: Date },
            },
        ],
        currentStage: { type: String, default: 'received' },
        estimatedCost: { type: Number },
        laborCharges: { type: Number, default: 0 },
        items: [
            {
                itemId: { type: Schema.Types.ObjectId, ref: 'Product' },
                name: { type: String },
                quantity: { type: Number },
                price: { type: Number },
            },
        ],
        totalAmount: { type: Number },
    },
    { timestamps: true }
);

JobCardSchema.index({ businessId: 1, currentStage: 1 });

export const JobCard = mongoose.model<IJobCard>('JobCard', JobCardSchema);

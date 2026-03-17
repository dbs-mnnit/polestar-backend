import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceSlot extends Document {
    businessId: mongoose.Types.ObjectId;
    staffId: mongoose.Types.ObjectId;
    date: Date;
    slots: {
        startTime: string; // HH:mm
        endTime: string;   // HH:mm
        status: 'available' | 'booked' | 'blocked';
        bookingId?: mongoose.Types.ObjectId;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const ServiceSlotSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        staffId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        date: { type: Date, required: true },
        slots: [
            {
                startTime: { type: String, required: true },
                endTime: { type: String, required: true },
                status: { 
                    type: String, 
                    enum: ['available', 'booked', 'blocked'], 
                    default: 'available' 
                },
                bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
            },
        ],
    },
    { timestamps: true }
);

ServiceSlotSchema.index({ businessId: 1, staffId: 1, date: 1 }, { unique: true });

export const ServiceSlot = mongoose.model<IServiceSlot>('ServiceSlot', ServiceSlotSchema);

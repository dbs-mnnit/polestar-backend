import mongoose, { Schema, Document } from 'mongoose';

export interface ICoinTransaction extends Document {
    customerId: mongoose.Types.ObjectId;
    type: 'EARN' | 'REDEEM' | 'REWARD' | 'SETTLE';
    amount: number;
    businessId: mongoose.Types.ObjectId;
    orderId?: mongoose.Types.ObjectId;
    status: 'PENDING' | 'COMPLETED' | 'REVERSED';
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

const CoinTransactionSchema: Schema = new Schema(
    {
        customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        type: { 
            type: String, 
            enum: ['EARN', 'REDEEM', 'REWARD', 'SETTLE'], 
            required: true 
        },
        amount: { type: Number, required: true },
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
        orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
        status: { 
            type: String, 
            enum: ['PENDING', 'COMPLETED', 'REVERSED'], 
            default: 'COMPLETED' 
        },
        description: { type: String },
    },
    { timestamps: true }
);

CoinTransactionSchema.index({ customerId: 1, createdAt: -1 });
CoinTransactionSchema.index({ businessId: 1, type: 1 });

export const CoinTransaction = mongoose.model<ICoinTransaction>('CoinTransaction', CoinTransactionSchema);

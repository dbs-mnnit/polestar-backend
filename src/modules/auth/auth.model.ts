/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the user
 *         name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         phone:
 *           type: string
 *         role:
 *           type: string
 *           enum: [superadmin, owner, admin, staff, designer, analyst]
 *         provider:
 *           type: string
 *           enum: [local, google]
 *         googleId:
 *           type: string
 *         isEmailVerified:
 *           type: boolean
 *         starCoinBalance:
 *           type: number
 *         lastLogin:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    phone?: string;
    password?: string;
    provider: 'local' | 'google';
    googleId?: string;
    role: 'superadmin' | 'owner' | 'admin' | 'staff' | 'designer' | 'analyst';
    resetPasswordToken?: string;
    resetPasswordExpire?: Date;
    isEmailVerified: boolean;
    emailVerificationCode?: string;
    starCoinBalance: number;
    loginAttempts: number;
    lockUntil?: Date;
    lastLogin?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        phone: { type: String },
        password: { 
            type: String, 
            required: function(this: any) { return this.provider === 'local'; } 
        },
        provider: { type: String, enum: ['local', 'google'], default: 'local' },
        googleId: { type: String, unique: true, sparse: true },
        role: { type: String, enum: ['superadmin', 'owner', 'admin', 'staff', 'designer', 'analyst'], default: 'owner' },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
        isEmailVerified: { type: Boolean, default: false },
        emailVerificationCode: String,
        starCoinBalance: { type: Number, default: 0 },
        loginAttempts: { type: Number, default: 0 },
        lockUntil: Date,
        lastLogin: Date,
    },
    { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);

import crypto from 'crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser } from './auth.model';
import { config } from '../../core/config';
import { EmailProviderFactory } from '../../providers/email.provider';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(config.GOOGLE_CLIENT_ID);

export class AuthService {
    private static generateToken(user: IUser, expiresIn: string) {
        return jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            config.JWT_SECRET as jwt.Secret,
            { expiresIn: expiresIn as any }
        );
    }

    static async signup(data: any): Promise<any> {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const existingUser = await User.findOne({ email: data.email }).session(session);
            if (existingUser) {
                throw { statusCode: 400, message: 'Email already in use' };
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(data.password, salt);

            const user = await User.create([{
                ...data,
                password: hashedPassword,
            }], { session });

            // Atomic Business Shell Creation
            const { Business } = require('../business/business.model');
            await Business.create([{
                name: `${data.name}'s Business`,
                email: data.email,
                ownerId: user[0]._id,
                teamConfig: { onboardingStatus: 'STARTED' }
            }], { session });

            await session.commitTransaction();

            const accessToken = this.generateToken(user[0], '1h');
            const refreshToken = this.generateToken(user[0], '7d');

            return {
                user: {
                    id: user[0]._id,
                    name: user[0].name,
                    email: user[0].email,
                    role: user[0].role,
                },
                accessToken,
                refreshToken,
                nextStep: 'VERIFY_EMAIL'
            };
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    static async login(data: any): Promise<any> {
        const user = await User.findOne({ email: data.email });
        if (!user) {
            throw { statusCode: 401, message: 'Invalid credentials' };
        }

        // Brute-force protection
        if (user.lockUntil && user.lockUntil > new Date()) {
            throw { 
                statusCode: 403, 
                message: `Account is locked. Try again after ${user.lockUntil.toLocaleTimeString()}` 
            };
        }

        const isMatch = await bcrypt.compare(data.password, user.password!);
        if (!isMatch) {
            user.loginAttempts += 1;
            if (user.loginAttempts >= 5) {
                user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lock
            }
            await user.save();
            throw { statusCode: 401, message: 'Invalid credentials' };
        }

        // Reset attempts on success
        user.loginAttempts = 0;
        user.lockUntil = undefined;
        user.lastLogin = new Date();
        await user.save();

        const accessToken = this.generateToken(user, '1h');
        const refreshToken = this.generateToken(user, '7d');

        // Check onboarding status
        const { Business } = require('../business/business.model');
        const business = await Business.findOne({ ownerId: user._id });
        let nextStep = business?.teamConfig?.onboardingStatus;
        
        if (nextStep === 'COMPLETED') {
            nextStep = null;
        } else if (nextStep === 'STARTED' || !nextStep) {
            nextStep = user.isEmailVerified ? 'PROFILE' : 'VERIFY_EMAIL';
        }

        return {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
            refreshToken,
            nextStep
        };
    }

    static async googleLogin(idToken: string): Promise<any> {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const ticket = await client.verifyIdToken({
                idToken,
                audience: config.GOOGLE_CLIENT_ID,
            });
            const payload = ticket.getPayload();
            if (!payload || !payload.email) {
                throw { statusCode: 400, message: 'Invalid Google token' };
            }

            const { email, name, sub: googleId } = payload;

            let user = await User.findOne({ 
                $or: [{ googleId }, { email }] 
            }).session(session);

            if (!user) {
                // Create new user
                const newUserArr = await User.create([{
                    name: name || email.split('@')[0],
                    email,
                    googleId,
                    provider: 'google',
                    isEmailVerified: true,
                }], { session });
                user = newUserArr[0];

                // Atomic Business Shell Creation
                const { Business } = require('../business/business.model');
                await Business.create([{
                    name: `${user.name}'s Business`,
                    email: email,
                    ownerId: user._id,
                    teamConfig: { onboardingStatus: 'STARTED' }
                }], { session });
            } else {
                // Link Google account if not already linked
                if (!user.googleId) {
                    user.googleId = googleId;
                    user.provider = 'google';
                    user.isEmailVerified = true;
                    await user.save({ session });
                }
            }

            await session.commitTransaction();

            const accessToken = this.generateToken(user, '1h');
            const refreshToken = this.generateToken(user, '7d');

            // Check onboarding status
            const { Business } = require('../business/business.model');
            const business = await Business.findOne({ ownerId: user._id });
            let nextStep = business?.teamConfig?.onboardingStatus;

            if (nextStep === 'COMPLETED') {
                nextStep = null;
            } else if (nextStep === 'STARTED' || !nextStep) {
                nextStep = user.isEmailVerified ? 'PROFILE' : 'VERIFY_EMAIL';
            }

            return {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                accessToken,
                refreshToken,
                nextStep
            };
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    static async refreshToken(token: string): Promise<any> {
        try {
            const decoded = jwt.verify(token, config.JWT_SECRET) as any;
            const user = await User.findById(decoded.id);

            if (!user) {
                throw new Error();
            }

            const accessToken = this.generateToken(user, '1h');
            const newRefreshToken = this.generateToken(user, '7d');

            return { accessToken, refreshToken: newRefreshToken };
        } catch (error) {
            throw { statusCode: 401, message: 'Invalid refresh token' };
        }
    }

    static async forgotPassword(email: string): Promise<void> {
        const user = await User.findOne({ email });
        if (!user) {
            throw { statusCode: 404, message: 'User not found' };
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');
        user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await user.save();

        // Send Email
        const resetUrl = `${config.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
        const emailProvider = EmailProviderFactory.getProvider();

        await emailProvider.sendEmail({
            to: user.email,
            subject: 'Polestar - Reset your password',
            html: `
                <div style="background-color: #ffffff; color: #1a1a1a; padding: 40px; font-family: 'Plus Jakarta Sans', sans-serif, system-ui; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 24px;">
                    <div style="margin-bottom: 32px;">
                        <span style="font-size: 24px; font-weight: 800; color: #7c3aed; letter-spacing: -0.5px;">Polestar</span>
                    </div>
                    <h1 style="color: #111827; font-size: 28px; font-weight: 800; margin-bottom: 16px; letter-spacing: -0.5px;">Reset your password</h1>
                    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">We received a request to reset the password for your Polestar account. Click the button below to choose a new one. This link will expire in 10 minutes.</p>
                    <div style="text-align: left; margin: 32px 0;">
                        <a href="${resetUrl}" style="background-color: #7c3aed; color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 14px; display: inline-block; transition: all 0.2s;">Reset Password</a>
                    </div>
                    <p style="color: #9ca3af; font-size: 14px; margin-top: 32px;">If you didn't request this, you can safely ignore this email.</p>
                    <div style="border-top: 1px solid #f3f4f6; margin-top: 40px; padding-top: 24px;">
                        <p style="color: #9ca3af; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">&copy; 2026 Polestar Technologies Inc.</p>
                    </div>
                </div>
            `,
        });
    }

    static async resetPassword(token: string, password: string): Promise<void> {
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            throw { statusCode: 400, message: 'Invalid or expired reset token' };
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();
    }

    static async sendVerificationCode(userId: string): Promise<void> {
        const user = await User.findById(userId);
        if (!user) throw { statusCode: 404, message: 'User not found' };

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        user.emailVerificationCode = code;
        await user.save();

        const emailProvider = EmailProviderFactory.getProvider();
        await emailProvider.sendEmail({
            to: user.email,
            subject: 'Polestar - Verify your email',
            html: `
                <div style="background-color: #ffffff; color: #1a1a1a; padding: 40px; font-family: 'Plus Jakarta Sans', sans-serif, system-ui; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 24px;">
                    <div style="margin-bottom: 32px;">
                        <span style="font-size: 24px; font-weight: 800; color: #7c3aed; letter-spacing: -0.5px;">Polestar</span>
                    </div>
                    <h1 style="color: #111827; font-size: 28px; font-weight: 800; margin-bottom: 16px; letter-spacing: -0.5px;">Verify your identity</h1>
                    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">To complete your sign-up, please enter the following 6-digit verification code in your browser.</p>
                    <div style="text-align: center; margin: 32px 0;">
                        <div style="background-color: #f9fafb; color: #7c3aed; padding: 24px; border-radius: 16px; font-size: 48px; font-weight: 800; letter-spacing: 8px; border: 1px solid #f3f4f6; display: inline-block;">${code}</div>
                    </div>
                    <p style="color: #9ca3af; font-size: 14px; margin-top: 32px;">This code will expire in 10 minutes. If you didn't request this, you can ignore this email.</p>
                    <div style="border-top: 1px solid #f3f4f6; margin-top: 40px; padding-top: 24px;">
                        <p style="color: #9ca3af; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">&copy; 2026 Polestar Technologies Inc.</p>
                    </div>
                </div>
            `,
        });
    }

    static async verifyEmail(userId: string, code: string): Promise<void> {
        const user = await User.findById(userId);
        if (!user) throw { statusCode: 404, message: 'User not found' };

        if (user.emailVerificationCode !== code) {
            throw { statusCode: 400, message: 'Invalid verification code' };
        }

        user.isEmailVerified = true;
        user.emailVerificationCode = undefined;
        await user.save();
    }
}

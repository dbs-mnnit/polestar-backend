"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_model_1 = require("./auth.model");
const config_1 = require("../../core/config");
const email_provider_1 = require("../../providers/email.provider");
class AuthService {
    static generateToken(user, expiresIn) {
        return jsonwebtoken_1.default.sign({ id: user._id, email: user.email, role: user.role }, config_1.config.JWT_SECRET, { expiresIn: expiresIn });
    }
    static async signup(data) {
        const existingUser = await auth_model_1.User.findOne({ email: data.email });
        if (existingUser) {
            throw { statusCode: 400, message: 'Email already in use' };
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash(data.password, salt);
        const user = await auth_model_1.User.create({
            ...data,
            password: hashedPassword,
        });
        const accessToken = this.generateToken(user, '1h');
        const refreshToken = this.generateToken(user, '7d');
        return {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
            refreshToken,
        };
    }
    static async login(data) {
        const user = await auth_model_1.User.findOne({ email: data.email });
        if (!user) {
            throw { statusCode: 401, message: 'Invalid credentials' };
        }
        const isMatch = await bcryptjs_1.default.compare(data.password, user.password);
        if (!isMatch) {
            throw { statusCode: 401, message: 'Invalid credentials' };
        }
        const accessToken = this.generateToken(user, '1h');
        const refreshToken = this.generateToken(user, '7d');
        return {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
            refreshToken,
        };
    }
    static async refreshToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, config_1.config.JWT_SECRET);
            const user = await auth_model_1.User.findById(decoded.id);
            if (!user) {
                throw new Error();
            }
            const accessToken = this.generateToken(user, '1h');
            const newRefreshToken = this.generateToken(user, '7d');
            return { accessToken, refreshToken: newRefreshToken };
        }
        catch (error) {
            throw { statusCode: 401, message: 'Invalid refresh token' };
        }
    }
    static async forgotPassword(email) {
        const user = await auth_model_1.User.findOne({ email });
        if (!user) {
            throw { statusCode: 404, message: 'User not found' };
        }
        // Generate reset token
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto_1.default
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');
        user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        await user.save();
        // Send Email
        const resetUrl = `${config_1.config.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
        const emailProvider = email_provider_1.EmailProviderFactory.getProvider();
        await emailProvider.sendEmail({
            to: user.email,
            subject: 'PoleStar - Password Reset Request',
            html: `<h1>Password Reset</h1><p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 10 minutes.</p>`,
        });
    }
    static async resetPassword(token, password) {
        const hashedToken = crypto_1.default
            .createHash('sha256')
            .update(token)
            .digest('hex');
        const user = await auth_model_1.User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() },
        });
        if (!user) {
            throw { statusCode: 400, message: 'Invalid or expired reset token' };
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        user.password = await bcryptjs_1.default.hash(password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();
    }
    static async sendVerificationCode(userId) {
        const user = await auth_model_1.User.findById(userId);
        if (!user)
            throw { statusCode: 404, message: 'User not found' };
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        user.emailVerificationCode = code;
        await user.save();
        const emailProvider = email_provider_1.EmailProviderFactory.getProvider();
        await emailProvider.sendEmail({
            to: user.email,
            subject: 'PoleStar - Email Verification',
            html: `<h1>Verify your email</h1><p>Your verification code is: <strong>${code}</strong></p>`,
        });
    }
    static async verifyEmail(userId, code) {
        const user = await auth_model_1.User.findById(userId);
        if (!user)
            throw { statusCode: 404, message: 'User not found' };
        if (user.emailVerificationCode !== code) {
            throw { statusCode: 400, message: 'Invalid verification code' };
        }
        user.isEmailVerified = true;
        user.emailVerificationCode = undefined;
        await user.save();
    }
}
exports.AuthService = AuthService;

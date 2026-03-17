"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const crypto_1 = __importDefault(require("crypto"));
const business_model_1 = require("./business.model");
const invitation_model_1 = require("./invitation.model");
const auth_model_1 = require("../auth/auth.model");
const email_provider_1 = require("../../providers/email.provider");
const config_1 = require("../../core/config");
class TeamService {
    static async inviteMember(businessId, email, role) {
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours
        const invitation = await invitation_model_1.Invitation.create({
            businessId,
            email,
            role,
            token,
            expiresAt,
        });
        const emailProvider = email_provider_1.EmailProviderFactory.getProvider();
        await emailProvider.sendEmail({
            to: email,
            subject: 'You are invited to join a PoleStar Team',
            html: `<h1>PoleStar Invitation</h1>
                   <p>You have been invited to join a business team on PoleStar as a <strong>${role}</strong>.</p>
                   <a href="${config_1.config.FRONTEND_URL}/join?token=${token}">Accept Invitation</a>`,
        });
        return invitation;
    }
    static async acceptInvitation(token, userId) {
        const invitation = await invitation_model_1.Invitation.findOne({ token, status: 'pending', expiresAt: { $gt: new Date() } });
        if (!invitation)
            throw { statusCode: 400, message: 'Invalid or expired invitation' };
        const business = await business_model_1.Business.findById(invitation.businessId);
        if (!business)
            throw { statusCode: 404, message: 'Business not found' };
        // Add to team
        business.members.push({ userId: new mongoose_1.default.Types.ObjectId(userId), role: invitation.role });
        await business.save();
        invitation.status = 'accepted';
        await invitation.save();
        const user = await auth_model_1.User.findById(userId);
        if (user) {
            user.role = invitation.role;
            await user.save();
        }
        return business;
    }
}
exports.TeamService = TeamService;

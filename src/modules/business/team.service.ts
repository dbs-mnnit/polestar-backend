import mongoose from 'mongoose';
import crypto from 'crypto';
import { Business } from './business.model';
import { Invitation } from './invitation.model';
import { User } from '../auth/auth.model';
import { EmailProviderFactory } from '../../providers/email.provider';
import { config } from '../../core/config';

export class TeamService {
    static async inviteMember(businessId: string, email: string, role: string) {
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

        const invitation = await Invitation.create({
            businessId,
            email,
            role,
            token,
            expiresAt,
        });

        const emailProvider = EmailProviderFactory.getProvider();
        await emailProvider.sendEmail({
            to: email,
            subject: 'You are invited to join a PoleStar Team',
            html: `<h1>PoleStar Invitation</h1>
                   <p>You have been invited to join a business team on PoleStar as a <strong>${role}</strong>.</p>
                   <a href="${config.FRONTEND_URL}/join?token=${token}">Accept Invitation</a>`,
        });

        return invitation;
    }

    static async acceptInvitation(token: string, userId: string) {
        const invitation = await Invitation.findOne({ token, status: 'pending', expiresAt: { $gt: new Date() } });
        if (!invitation) throw { statusCode: 400, message: 'Invalid or expired invitation' };

        const business = await Business.findById(invitation.businessId);
        if (!business) throw { statusCode: 404, message: 'Business not found' };

        // Add to team
        business.members.push({ userId: new mongoose.Types.ObjectId(userId) as any, role: invitation.role as any });
        await business.save();

        invitation.status = 'accepted';
        await invitation.save();

        const user = await User.findById(userId);
        if (user) {
            user.role = invitation.role as any;
            await user.save();
        }

        return business;
    }
}

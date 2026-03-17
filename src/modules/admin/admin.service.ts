import { Business } from '../business/business.model';
import { User } from '../auth/auth.model';
import { CampaignAnalytics } from '../analytics/analytics.model';
import { Billing } from '../billing/billing.model';
import { Role } from './rbac.model';
import { AuditLog } from './audit.model';
import { auditLogger } from '../../core/auditLogger';

export class SuperAdminService {
    static async getPlatformStats() {
        const [businessCount, userCount, totalRevenue, totalCampaignStats] = await Promise.all([
            Business.countDocuments(),
            User.countDocuments(),
            Billing.aggregate([
                { $match: { status: 'paid' } },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            CampaignAnalytics.aggregate([
                {
                    $group: {
                        _id: null,
                        sent: { $sum: '$sent' },
                        delivered: { $sum: '$delivered' },
                        opened: { $sum: '$opened' },
                    },
                },
            ]),
        ]);

        return {
            businesses: businessCount,
            users: userCount,
            revenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
            campaigns: totalCampaignStats.length > 0 ? totalCampaignStats[0] : { sent: 0, delivered: 0, opened: 0 },
        };
    }

    static async getAllBusinesses() {
        return await Business.find().populate('ownerId', 'name email').sort({ createdAt: -1 });
    }

    static async updateBusinessStatus(businessId: string, status: 'active' | 'suspended') {
        // This would likely be a field in the business model, adding it now or assuming it exists
        // For brevity, assuming we update a generic field or would add 'status' to IBusiness
        return await Business.findByIdAndUpdate(businessId, { status }, { new: true });
    }

    static async getAllUsers() {
        return await User.find().select('-password').sort({ createdAt: -1 });
    }

    static async getAllInvoices() {
        return await Billing.find().populate('businessId', 'name').sort({ createdAt: -1 });
    }

    // Role & Permission Management
    static async createRole(data: any) {
        return await Role.create({ ...data, isSystemRole: false });
    }

    static async getRoles() {
        return await Role.find();
    }

    static async updateRole(roleId: string, permissions: string[]) {
        return await Role.findByIdAndUpdate(roleId, { permissions }, { new: true });
    }

    // Advanced User Management
    static async updateUserRole(userId: string, role: string) {
        return await User.findByIdAndUpdate(userId, { role }, { new: true });
    }

    // Audit Logs
    static async getAuditLogs(filters: any = {}, limit: number = 100) {
        return await AuditLog.find(filters).populate('userId', 'name email').limit(limit).sort({ createdAt: -1 });
    }

    static async issueManualCredits(businessId: string, amount: number, reason: string) {
        const { CreditsService } = require('../credits/credits.service');
        return await CreditsService.addCredits(businessId, amount, 'manual_adjustment', reason);
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminService = void 0;
const business_model_1 = require("../business/business.model");
const auth_model_1 = require("../auth/auth.model");
const analytics_model_1 = require("../analytics/analytics.model");
const billing_model_1 = require("../billing/billing.model");
const rbac_model_1 = require("./rbac.model");
const audit_model_1 = require("./audit.model");
class SuperAdminService {
    static async getPlatformStats() {
        const [businessCount, userCount, totalRevenue, totalCampaignStats] = await Promise.all([
            business_model_1.Business.countDocuments(),
            auth_model_1.User.countDocuments(),
            billing_model_1.Billing.aggregate([
                { $match: { status: 'paid' } },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            analytics_model_1.CampaignAnalytics.aggregate([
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
        return await business_model_1.Business.find().populate('ownerId', 'name email').sort({ createdAt: -1 });
    }
    static async updateBusinessStatus(businessId, status) {
        // This would likely be a field in the business model, adding it now or assuming it exists
        // For brevity, assuming we update a generic field or would add 'status' to IBusiness
        return await business_model_1.Business.findByIdAndUpdate(businessId, { status }, { new: true });
    }
    static async getAllUsers() {
        return await auth_model_1.User.find().select('-password').sort({ createdAt: -1 });
    }
    static async getAllInvoices() {
        return await billing_model_1.Billing.find().populate('businessId', 'name').sort({ createdAt: -1 });
    }
    // Role & Permission Management
    static async createRole(data) {
        return await rbac_model_1.Role.create({ ...data, isSystemRole: false });
    }
    static async getRoles() {
        return await rbac_model_1.Role.find();
    }
    static async updateRole(roleId, permissions) {
        return await rbac_model_1.Role.findByIdAndUpdate(roleId, { permissions }, { new: true });
    }
    // Advanced User Management
    static async updateUserRole(userId, role) {
        return await auth_model_1.User.findByIdAndUpdate(userId, { role }, { new: true });
    }
    // Audit Logs
    static async getAuditLogs(filters = {}, limit = 100) {
        return await audit_model_1.AuditLog.find(filters).populate('userId', 'name email').limit(limit).sort({ createdAt: -1 });
    }
    static async issueManualCredits(businessId, amount, reason) {
        const { CreditsService } = require('../credits/credits.service');
        return await CreditsService.addCredits(businessId, amount, 'manual_adjustment', reason);
    }
}
exports.SuperAdminService = SuperAdminService;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const analytics_model_1 = require("./analytics.model");
const campaigns_model_1 = require("../campaigns/campaigns.model");
class AnalyticsService {
    static async getOverview(businessId) {
        const campaigns = await campaigns_model_1.Campaign.find({ businessId }, '_id');
        const campaignIds = campaigns.map((c) => c._id);
        const aggregates = await analytics_model_1.CampaignAnalytics.aggregate([
            { $match: { campaignId: { $in: campaignIds } } },
            {
                $group: {
                    _id: null,
                    totalSent: { $sum: '$sent' },
                    totalDelivered: { $sum: '$delivered' },
                    totalOpened: { $sum: '$opened' },
                    totalClicked: { $sum: '$clicked' },
                    totalFailed: { $sum: '$failed' },
                },
            },
        ]);
        return aggregates.length > 0
            ? aggregates[0]
            : {
                totalSent: 0,
                totalDelivered: 0,
                totalOpened: 0,
                totalClicked: 0,
                totalFailed: 0,
            };
    }
    static async getCampaignAnalytics(businessId, campaignId) {
        // Validate campaign belongs to business
        const campaign = await campaigns_model_1.Campaign.findOne({ _id: campaignId, businessId });
        if (!campaign) {
            throw { statusCode: 404, message: 'Campaign not found' };
        }
        const analytics = await analytics_model_1.CampaignAnalytics.findOne({ campaignId });
        if (!analytics) {
            throw { statusCode: 404, message: 'Analytics not ready for this campaign' };
        }
        return analytics;
    }
    static async getDailyStats(businessId, days = 7) {
        const campaigns = await campaigns_model_1.Campaign.find({ businessId }, '_id');
        const campaignIds = campaigns.map((c) => c._id);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const stats = await analytics_model_1.CampaignAnalytics.aggregate([
            {
                $match: {
                    campaignId: { $in: campaignIds },
                    updatedAt: { $gte: startDate },
                },
            },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
                    sent: { $sum: '$sent' },
                    delivered: { $sum: '$delivered' },
                    opened: { $sum: '$opened' },
                    clicked: { $sum: '$clicked' },
                    failed: { $sum: '$failed' },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        return stats;
    }
}
exports.AnalyticsService = AnalyticsService;

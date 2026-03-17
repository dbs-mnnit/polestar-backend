import { CampaignAnalytics } from './analytics.model';
import { Campaign } from '../campaigns/campaigns.model';

export class AnalyticsService {
    static async getOverview(businessId: string) {
        const campaigns = await Campaign.find({ businessId }, '_id');
        const campaignIds = campaigns.map((c) => c._id);

        const aggregates = await CampaignAnalytics.aggregate([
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

    static async getCampaignAnalytics(businessId: string, campaignId: string) {
        // Validate campaign belongs to business
        const campaign = await Campaign.findOne({ _id: campaignId, businessId });
        if (!campaign) {
            throw { statusCode: 404, message: 'Campaign not found' };
        }

        const analytics = await CampaignAnalytics.findOne({ campaignId });
        if (!analytics) {
            throw { statusCode: 404, message: 'Analytics not ready for this campaign' };
        }

        return analytics;
    }

    static async getDailyStats(businessId: string, days: number = 7) {
        const campaigns = await Campaign.find({ businessId }, '_id');
        const campaignIds = campaigns.map((c) => c._id);

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const stats = await CampaignAnalytics.aggregate([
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

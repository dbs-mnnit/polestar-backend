import { CampaignAnalytics } from '../analytics/analytics.model';
import { Campaign } from '../campaigns/campaigns.model';
import { GeminiProvider } from '../../providers/ai/gemini.provider';
import { logger } from '../../core/logger';

export class GrowthInsightsService {
    private static gemini = new GeminiProvider();

    static async getCampaignInsights(campaignId: string) {
        try {
            const analytics = await CampaignAnalytics.findOne({ campaignId });
            const campaign = await Campaign.findById(campaignId);

            if (!analytics || !campaign) {
                throw new Error('Campaign or analytics not found');
            }

            const prompt = `
            Analyze the following marketing campaign results for a MSME business:
            Campaign Name: ${campaign.name}
            Channel: ${campaign.channel}
            Sent: ${analytics.sent}
            Delivered: ${analytics.delivered} (Rate: ${(analytics.delivered / analytics.sent * 100).toFixed(2)}%)
            Opened: ${analytics.opened} (Rate: ${(analytics.opened / analytics.delivered * 100).toFixed(2)}%)
            Clicked: ${analytics.clicked}

            Provide 3 actionable insights to improve performance for the next campaign. 
            Focus on subject lines, timing, and audience segmentation. Keep it concise and encouraging.
            `;

            const insights = await this.gemini.generateMarketingCopy(prompt);
            return insights;
        } catch (error) {
            logger.error(error, 'Failed to generate campaign insights');
            return "Unable to generate insights at this time. Keep monitoring your campaign performance!";
        }
    }
}

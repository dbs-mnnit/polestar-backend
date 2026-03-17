"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GrowthInsightsService = void 0;
const analytics_model_1 = require("../analytics/analytics.model");
const campaigns_model_1 = require("../campaigns/campaigns.model");
const gemini_provider_1 = require("../../providers/ai/gemini.provider");
const logger_1 = require("../../core/logger");
class GrowthInsightsService {
    static gemini = new gemini_provider_1.GeminiProvider();
    static async getCampaignInsights(campaignId) {
        try {
            const analytics = await analytics_model_1.CampaignAnalytics.findOne({ campaignId });
            const campaign = await campaigns_model_1.Campaign.findById(campaignId);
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
        }
        catch (error) {
            logger_1.logger.error(error, 'Failed to generate campaign insights');
            return "Unable to generate insights at this time. Keep monitoring your campaign performance!";
        }
    }
}
exports.GrowthInsightsService = GrowthInsightsService;

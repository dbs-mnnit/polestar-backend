"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignsService = void 0;
const campaigns_model_1 = require("./campaigns.model");
const customers_model_1 = require("../customers/customers.model");
const queue_1 = require("../../core/queue");
const analytics_model_1 = require("../analytics/analytics.model");
const credits_service_1 = require("../credits/credits.service");
class CampaignsService {
    static async createCampaign(businessId, data) {
        // Determine audience size
        const audienceSize = await customers_model_1.Customer.countDocuments({ businessId });
        const campaign = await campaigns_model_1.Campaign.create({
            ...data,
            businessId,
            audienceSize,
            status: data.scheduledAt ? 'scheduled' : 'draft',
        });
        // Initialize analytics document
        await analytics_model_1.CampaignAnalytics.create({ campaignId: campaign._id });
        return campaign;
    }
    static async getCampaigns(businessId, limit = 50, skip = 0) {
        return await campaigns_model_1.Campaign.find({ businessId }).sort({ createdAt: -1 }).limit(limit).skip(skip);
    }
    static async getCampaignById(businessId, campaignId) {
        const campaign = await campaigns_model_1.Campaign.findOne({ _id: campaignId, businessId });
        if (!campaign)
            throw { statusCode: 404, message: 'Campaign not found' };
        return campaign;
    }
    static async launchCampaign(businessId, campaignId) {
        const campaign = await campaigns_model_1.Campaign.findOne({ _id: campaignId, businessId });
        if (!campaign)
            throw { statusCode: 404, message: 'Campaign not found' };
        if (campaign.status === 'processing' || campaign.status === 'completed') {
            throw { statusCode: 400, message: 'Campaign already processed or running' };
        }
        // Determine actual audience count
        const audienceSize = await customers_model_1.Customer.countDocuments({ businessId });
        if (audienceSize === 0) {
            throw { statusCode: 400, message: 'No customers found to send campaign' };
        }
        // Pre-flight Credit validation
        await credits_service_1.CreditsService.reserveCredits(businessId, campaign.channel, audienceSize);
        campaign.audienceSize = audienceSize;
        campaign.status = 'processing';
        await campaign.save();
        // Push dispatch job to Queue
        // Using BullMQ delay if scheduled in the future
        const delay = campaign.scheduledAt && campaign.scheduledAt.getTime() > Date.now()
            ? campaign.scheduledAt.getTime() - Date.now()
            : 0;
        await queue_1.campaignDispatchQueue.add('dispatchCampaign', { campaignId: campaign._id, businessId }, { delay });
        return campaign;
    }
}
exports.CampaignsService = CampaignsService;

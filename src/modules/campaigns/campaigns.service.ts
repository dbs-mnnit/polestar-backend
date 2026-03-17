import { Campaign, ICampaign } from './campaigns.model';
import { Customer } from '../customers/customers.model';
import { campaignDispatchQueue } from '../../core/queue';
import { CampaignAnalytics } from '../analytics/analytics.model';
import { CreditsService } from '../credits/credits.service';

export class CampaignsService {
    static async createCampaign(businessId: string, data: Partial<ICampaign>) {
        // Determine audience size
        const audienceSize = await Customer.countDocuments({ businessId });

        const campaign = await Campaign.create({
            ...data,
            businessId,
            audienceSize,
            status: data.scheduledAt ? 'scheduled' : 'draft',
        });

        // Initialize analytics document
        await CampaignAnalytics.create({ campaignId: campaign._id });

        return campaign;
    }

    static async getCampaigns(businessId: string, limit: number = 50, skip: number = 0) {
        return await Campaign.find({ businessId }).sort({ createdAt: -1 }).limit(limit).skip(skip);
    }

    static async getCampaignById(businessId: string, campaignId: string) {
        const campaign = await Campaign.findOne({ _id: campaignId, businessId });
        if (!campaign) throw { statusCode: 404, message: 'Campaign not found' };
        return campaign;
    }

    static async launchCampaign(businessId: string, campaignId: string) {
        const campaign = await Campaign.findOne({ _id: campaignId, businessId });
        if (!campaign) throw { statusCode: 404, message: 'Campaign not found' };
        if (campaign.status === 'processing' || campaign.status === 'completed') {
            throw { statusCode: 400, message: 'Campaign already processed or running' };
        }

        // Determine actual audience count
        const audienceSize = await Customer.countDocuments({ businessId });
        if (audienceSize === 0) {
            throw { statusCode: 400, message: 'No customers found to send campaign' };
        }

        // Pre-flight Credit validation
        await CreditsService.reserveCredits(businessId, campaign.channel, audienceSize);

        campaign.audienceSize = audienceSize;
        campaign.status = 'processing';
        await campaign.save();

        // Push dispatch job to Queue
        // Using BullMQ delay if scheduled in the future
        const delay = campaign.scheduledAt && campaign.scheduledAt.getTime() > Date.now()
            ? campaign.scheduledAt.getTime() - Date.now()
            : 0;

        await campaignDispatchQueue.add(
            'dispatchCampaign',
            { campaignId: campaign._id, businessId },
            { delay }
        );

        return campaign;
    }
}

import { Worker } from 'bullmq';
import { redisConnection, messageSendQueue } from '../core/queue';
import { connectDatabase } from '../core/database';
import { logger } from '../core/logger';
import { Campaign } from '../modules/campaigns/campaigns.model';
import { Customer } from '../modules/customers/customers.model';
import { CampaignMessage } from '../modules/campaignMessages/campaignMessages.model';

const BATCH_SIZE = 500;

export const runDispatcherWorker = async () => {
    await connectDatabase();

    const worker = new Worker(
        'campaignDispatchQueue',
        async (job) => {
            const { campaignId, businessId } = job.data;
            logger.info(`🚛 Dispatching campaign: ${campaignId}`);

            const campaign = await Campaign.findById(campaignId);
            if (!campaign) throw new Error('Campaign not found');

            // Fetch customers cursor to stream large datasets without memory blowups
            const customerCursor = Customer.find({ businessId }).lean().cursor();

            let batchCount = 0;
            let buffer: any[] = [];

            for await (const customer of customerCursor) {
                buffer.push({
                    campaignId: campaign._id,
                    businessId: campaign.businessId,
                    customerId: customer._id,
                    channel: campaign.channel,
                    status: 'pending',
                });

                if (buffer.length === BATCH_SIZE) {
                    const inserted = await CampaignMessage.insertMany(buffer);

                    await messageSendQueue.addBulk(
                        inserted.map((msg) => ({
                            name: 'sendMessageJob',
                            data: { messageId: msg._id },
                        }))
                    );

                    batchCount++;
                    buffer = [];
                }
            }

            // Flush remaining
            if (buffer.length > 0) {
                const inserted = await CampaignMessage.insertMany(buffer);
                await messageSendQueue.addBulk(
                    inserted.map((msg) => ({
                        name: 'sendMessageJob',
                        data: { messageId: msg._id },
                    }))
                );
                batchCount++;
            }

            logger.info(`✅ Campaign ${campaignId} dispatched in ${batchCount} batches`);

            campaign.status = 'completed';
            await campaign.save();
        },
        { connection: redisConnection as any, concurrency: 5 }
    );

    worker.on('failed', (job, err) => {
        logger.error(err, `❌ Dispatch worker failed on job ${job?.id}`);
    });

    logger.info('🚀 Campaign Dispatcher Worker started');
};

if (require.main === module) {
    runDispatcherWorker();
}

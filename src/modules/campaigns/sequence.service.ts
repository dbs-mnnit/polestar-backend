import { Sequence } from './sequence.model';
import { campaignDispatchQueue } from '../../core/queue';

export class SequenceService {
    static async createSequence(businessId: string, data: any) {
        return await Sequence.create({ ...data, businessId });
    }

    static async getSequences(businessId: string) {
        return await Sequence.find({ businessId }).sort({ createdAt: -1 });
    }

    static async enrollCustomer(sequenceId: string, customerId: string) {
        // Enrolling a customer means setting up the first step in a tracking table
        // Or simply triggering the first job with a delay
        const sequence = await Sequence.findById(sequenceId);
        if (!sequence || !sequence.isActive) return;

        for (const step of sequence.steps) {
            const delay = step.delayDays * 24 * 60 * 60 * 1000;

            // In a real enterprise app, we'd use a more robust "CustomerSequence" tracker
            // For now, we schedule jobs in BullMQ with the appropriate delay
            await campaignDispatchQueue.add(
                'dispatchSequenceStep',
                {
                    businessId: sequence.businessId,
                    customerId,
                    designId: step.designId,
                    channel: step.channel
                },
                { delay }
            );
        }
    }
}

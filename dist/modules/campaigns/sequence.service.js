"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SequenceService = void 0;
const sequence_model_1 = require("./sequence.model");
const queue_1 = require("../../core/queue");
class SequenceService {
    static async createSequence(businessId, data) {
        return await sequence_model_1.Sequence.create({ ...data, businessId });
    }
    static async getSequences(businessId) {
        return await sequence_model_1.Sequence.find({ businessId }).sort({ createdAt: -1 });
    }
    static async enrollCustomer(sequenceId, customerId) {
        // Enrolling a customer means setting up the first step in a tracking table
        // Or simply triggering the first job with a delay
        const sequence = await sequence_model_1.Sequence.findById(sequenceId);
        if (!sequence || !sequence.isActive)
            return;
        for (const step of sequence.steps) {
            const delay = step.delayDays * 24 * 60 * 60 * 1000;
            // In a real enterprise app, we'd use a more robust "CustomerSequence" tracker
            // For now, we schedule jobs in BullMQ with the appropriate delay
            await queue_1.campaignDispatchQueue.add('dispatchSequenceStep', {
                businessId: sequence.businessId,
                customerId,
                designId: step.designId,
                channel: step.channel
            }, { delay });
        }
    }
}
exports.SequenceService = SequenceService;

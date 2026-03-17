import { GrowthExperiment } from './growth-experiment.model';
import { GeminiProvider } from '../../providers/ai/gemini.provider';
import { logger } from '../../core/logger';

export class GrowthAgentService {
    private static ai = new GeminiProvider();

    static async suggestExperiment(businessId: string) {
        const prompt = `You are a growth marketing expert for an Indian MSME.
        Suggest ONE specific marketing experiment. Provide JSON:
        - "name": string (experiment title)
        - "type": "coupon" | "shipping" | "loyalty" | "promotion" | "re-engagement"
        - "config": { "discountPercent": number, "duration": number (days), "targetSegment": string }
        - "hypothesis": string (what you expect, 1 sentence)
        - "confidenceScore": number (0-100)`;

        const suggestion = await this.ai.generateStructuredJSON(prompt);
        if (!suggestion) throw new Error('AI could not generate experiment suggestion');

        const experiment = await GrowthExperiment.create({
            businessId,
            name: suggestion.name,
            type: suggestion.type,
            status: 'draft',
            config: suggestion.config,
            confidenceScore: suggestion.confidenceScore || 50,
        });

        return { experiment, hypothesis: suggestion.hypothesis };
    }

    static async activateExperiment(experimentId: string) {
        const exp = await GrowthExperiment.findById(experimentId);
        if (!exp) throw new Error('Experiment not found');
        exp.status = 'active';
        exp.startedAt = new Date();
        await exp.save();
        logger.info(`Growth experiment "${exp.name}" activated`);
        return exp;
    }

    static async completeExperiment(experimentId: string, results: any) {
        return await GrowthExperiment.findByIdAndUpdate(experimentId, {
            status: 'completed',
            completedAt: new Date(),
            results,
        }, { new: true });
    }

    static async getExperiments(businessId: string) {
        return await GrowthExperiment.find({ businessId }).sort({ createdAt: -1 });
    }
}

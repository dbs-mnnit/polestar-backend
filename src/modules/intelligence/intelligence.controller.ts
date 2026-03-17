import { Request, Response } from 'express';
import { ReviewService } from '../reviews/review.service';
import { CreditScoreService } from './credit-score.service';
import { SimulationService } from './simulation.service';
import { GrowthAgentService } from './growth-agent.service';

export class IntelligenceController {
    // === Reviews ===
    static async addReview(req: Request, res: Response) {
        try {
            const review = await ReviewService.addReview(req.body.businessId, req.body);
            res.status(201).json({ success: true, data: review });
        } catch (err: any) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    }

    static async getReviews(req: Request, res: Response) {
        try {
            const reviews = await ReviewService.getReviews(String(req.query.businessId), req.query);
            res.json({ success: true, data: reviews });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    static async replyToReview(req: Request, res: Response) {
        try {
            const review = await ReviewService.replyToReview(req.params.id as string, req.body.reply);
            res.json({ success: true, data: review });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getReviewStats(req: Request, res: Response) {
        try {
            const stats = await ReviewService.getStats(String(req.query.businessId));
            res.json({ success: true, data: stats });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    // === Credit Score ===
    static async getCreditScore(req: Request, res: Response) {
        try {
            const score = await CreditScoreService.calculateScore(String(req.query.businessId));
            res.json({ success: true, data: score });

        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    // === Simulation ===
    static async runSimulation(req: Request, res: Response) {
        try {
            const result = await SimulationService.runSimulation(req.body.businessId, req.body.params);
            res.json({ success: true, data: result });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    // === Growth Agent ===
    static async suggestExperiment(req: Request, res: Response) {
        try {
            const suggestion = await GrowthAgentService.suggestExperiment(req.body.businessId);
            res.status(201).json({ success: true, data: suggestion });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    static async activateExperiment(req: Request, res: Response) {
        try {
            const experiment = await GrowthAgentService.activateExperiment(req.params.id as string);
            res.json({ success: true, data: experiment });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getExperiments(req: Request, res: Response) {
        try {
            const experiments = await GrowthAgentService.getExperiments(String(req.query.businessId));
            res.json({ success: true, data: experiments });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }
}

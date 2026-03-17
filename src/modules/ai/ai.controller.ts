import { Request, Response, NextFunction } from 'express';
import { AIService } from './ai.service';
import { BusinessService } from '../business/business.service';
import { GrowthInsightsService } from '../support/insights.service';
import { APIResponse } from '../../utils/response';

export class AIController {
    /**
     * Generate marketing copy for campaigns
     */
    static async generateCopy(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { type, prompt } = req.body;
            const business = await BusinessService.getBusiness(req.user!.id);
            const copy = await AIService.generateCopy(type, prompt, business.name);
            APIResponse.success(res, { copy });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Generate AI-powered product descriptions
     */
    static async generateProductDescription(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { productName, category, features } = req.body;
            const business = await BusinessService.getBusiness(req.user!.id);
            const description = await AIService.generateProductDescription(productName, category, features || [], business.name);
            APIResponse.success(res, description);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get AI smart pricing suggestions for a product
     */
    static async getSmartPricing(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { productId } = req.params;
            const result = await AIService.suggestSmartPricing(business._id.toString(), productId);
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get AI customer segmentation analysis
     */
    static async getCustomerSegments(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await AIService.analyzeCustomerSegments(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get AI-generated weekly business insights digest
     */
    static async getBusinessInsights(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await AIService.generateBusinessInsights(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get AI-powered campaign performance insights
     */
    static async getCampaignInsights(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const campaignId = req.params.campaignId as string;
            const insights = await GrowthInsightsService.getCampaignInsights(campaignId);
            APIResponse.success(res, { insights });
        } catch (error) {
            next(error);
        }
    }
}

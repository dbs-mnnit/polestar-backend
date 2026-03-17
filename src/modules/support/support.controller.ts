import { Request, Response, NextFunction } from 'express';
import { SupportBotService } from './support.service';
import { KnowledgeBase } from './knowledge.model';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class SupportController {
    // Knowledge Base Management
    static async addKnowledge(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const kb = await KnowledgeBase.create({ ...req.body, businessId: business._id });
            APIResponse.success(res, kb, 'Knowledge added', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getKnowledge(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const kbs = await KnowledgeBase.find({ businessId: business._id });
            APIResponse.success(res, kbs);
        } catch (error) {
            next(error);
        }
    }

    // Chatbot Interaction
    static async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { businessId, threadId, message } = req.body;
            const response = await SupportBotService.generateResponse(businessId, threadId, message);
            APIResponse.success(res, response);
        } catch (error) {
            next(error);
        }
    }
}

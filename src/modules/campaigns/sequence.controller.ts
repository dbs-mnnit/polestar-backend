import { Request, Response, NextFunction } from 'express';
import { SequenceService } from './sequence.service';
import { BusinessService } from '../business/business.service';

export class SequenceController {
    static async createSequence(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SequenceService.createSequence(business._id.toString(), req.body);
            res.status(201).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getSequences(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SequenceService.getSequences(business._id.toString());
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

import { Request, Response, NextFunction } from 'express';
import { SegmentService } from './segment.service';
import { BusinessService } from '../business/business.service';

export class SegmentController {
    static async createSegment(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SegmentService.createSegment(business._id.toString(), req.body);
            res.status(201).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getSegments(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SegmentService.getSegments(business._id.toString());
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

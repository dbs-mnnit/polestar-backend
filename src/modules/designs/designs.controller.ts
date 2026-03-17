import { Request, Response, NextFunction } from 'express';
import { DesignsService } from './designs.service';
import { BusinessService } from '../business/business.service';

export class DesignsController {
    static async createDesign(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await DesignsService.createDesign(business._id.toString(), req.body);
            res.status(201).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getDesigns(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await DesignsService.getDesigns(business._id.toString());
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getDesignById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await DesignsService.getDesignById(business._id.toString(), req.params.id as string);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async updateDesign(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await DesignsService.updateDesign(business._id.toString(), req.params.id as string, req.body);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async deleteDesign(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            await DesignsService.deleteDesign(business._id.toString(), req.params.id as string);
            res.status(200).json({ success: true, message: 'Design deleted' });
        } catch (error) {
            next(error);
        }
    }
}

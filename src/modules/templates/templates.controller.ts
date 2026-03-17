import { Request, Response, NextFunction } from 'express';
import { TemplatesService } from './templates.service';
import { BusinessService } from '../business/business.service';

export class TemplatesController {
    static async createTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await TemplatesService.createTemplate(business._id.toString(), req.body);
            res.status(201).json({
                success: true,
                data: result,
                message: 'Template created successfully',
            });
        } catch (error) {
            next(error);
        }
    }

    static async getTemplates(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await TemplatesService.getTemplates(business._id.toString());
            res.status(200).json({
                success: true,
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getTemplateById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await TemplatesService.getTemplateById(business._id.toString(), req.params.id as string);
            res.status(200).json({
                success: true,
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async updateTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await TemplatesService.updateTemplate(business._id.toString(), req.params.id as string, req.body);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Template updated successfully',
            });
        } catch (error) {
            next(error);
        }
    }

    static async deleteTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await TemplatesService.deleteTemplate(business._id.toString(), req.params.id as string);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Template deleted successfully',
            });
        } catch (error) {
            next(error);
        }
    }
}

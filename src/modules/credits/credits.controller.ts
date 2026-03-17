import { Request, Response, NextFunction } from 'express';
import { CreditsService } from './credits.service';
import { BusinessService } from '../business/business.service';

export class CreditsController {
    static async getCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await CreditsService.getWallet(business._id.toString());
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async purchaseCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { amount } = req.body;
            const result = await CreditsService.purchaseCredits(business._id.toString(), amount);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Credits purchased successfully',
            });
        } catch (error) {
            next(error);
        }
    }

    static async getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const limit = parseInt(req.query.limit as string) || 50;
            const skip = parseInt(req.query.skip as string) || 0;
            const result = await CreditsService.getHistory(business._id.toString(), limit, skip);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

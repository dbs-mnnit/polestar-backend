import { Request, Response, NextFunction } from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { BusinessService } from '../business/business.service';

export class SubscriptionsController {
    static async getSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SubscriptionsService.getSubscription(business._id.toString());
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async upgradeSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SubscriptionsService.upgradeSubscription(business._id.toString(), req.body.plan);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Subscription upgraded successfully',
            });
        } catch (error) {
            next(error);
        }
    }

    static async cancelSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await SubscriptionsService.cancelSubscription(business._id.toString());
            res.status(200).json({
                success: true,
                data: result,
                message: 'Subscription canceled',
            });
        } catch (error) {
            next(error);
        }
    }
}

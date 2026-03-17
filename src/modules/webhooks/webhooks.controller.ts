import { Request, Response, NextFunction } from 'express';
import { WebhooksService } from './webhooks.service';

export class WebhooksController {
    static async twilio(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const signature = req.headers['x-twilio-signature'] as string;
            await WebhooksService.handleTwilioEvent(req.body, signature);
            res.status(200).send('<Response></Response>');
        } catch (error) {
            next(error);
        }
    }

    static async sendgrid(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            await WebhooksService.handleSendGridEvent(req.body);
            res.status(200).json({ success: true });
        } catch (error) {
            next(error);
        }
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhooksController = void 0;
const webhooks_service_1 = require("./webhooks.service");
class WebhooksController {
    static async twilio(req, res, next) {
        try {
            const signature = req.headers['x-twilio-signature'];
            await webhooks_service_1.WebhooksService.handleTwilioEvent(req.body, signature);
            res.status(200).send('<Response></Response>');
        }
        catch (error) {
            next(error);
        }
    }
    static async sendgrid(req, res, next) {
        try {
            await webhooks_service_1.WebhooksService.handleSendGridEvent(req.body);
            res.status(200).json({ success: true });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.WebhooksController = WebhooksController;

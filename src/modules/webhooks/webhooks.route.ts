/**
 * @swagger
 * tags:
 *   name: Webhooks
 *   description: External service event listeners (Twilio, SendGrid)
 */

import { Router } from 'express';
import { WebhooksController } from './webhooks.controller';

const router = Router();

/**
 * @swagger
 * /webhooks/twilio:
 *   post:
 *     summary: Twilio SMS/WhatsApp status callback
 *     tags: [Webhooks]
 *     responses:
 *       200:
 *         description: Webhook received
 */
router.post('/twilio', WebhooksController.twilio);

/**
 * @swagger
 * /webhooks/sendgrid:
 *   post:
 *     summary: SendGrid email event webhook (delivered, opened, etc.)
 *     tags: [Webhooks]
 *     responses:
 *       200:
 *         description: Webhook received
 */
router.post('/sendgrid', WebhooksController.sendgrid);

export default router;

/**
 * @swagger
 * tags:
 *   name: Subscriptions
 *   description: SaaS plan management and business subscriptions
 */

import { Router } from 'express';
import { SubscriptionsController } from './subscriptions.controller';
import { validate } from '../../middlewares/validate.middleware';
import { upgradeSubscriptionSchema } from './subscriptions.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /subscriptions:
 *   get:
 *     summary: Get current business subscription details
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subscription'
 */
router.get('/', SubscriptionsController.getSubscription);

/**
 * @swagger
 * /subscriptions/upgrade:
 *   post:
 *     summary: Upgrade business to a higher plan
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [plan]
 *             properties:
 *               plan: { type: string, enum: [starter, pro, enterprise] }
 *     responses:
 *       200:
 *         description: Subscription upgraded
 */
router.post('/upgrade', validate(upgradeSubscriptionSchema), SubscriptionsController.upgradeSubscription);

/**
 * @swagger
 * /subscriptions/cancel:
 *   post:
 *     summary: Cancel current active subscription
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription cancelled
 */
router.post('/cancel', SubscriptionsController.cancelSubscription);

export default router;

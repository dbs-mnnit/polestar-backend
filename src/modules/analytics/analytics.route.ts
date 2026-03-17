/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Campaign performance and business overview statistics
 */

import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /analytics/overview:
 *   get:
 *     summary: Get business performance overview
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overview stats
 */
router.get('/overview', AnalyticsController.getOverview);

/**
 * @swagger
 * /analytics/daily-stats:
 *   get:
 *     summary: Get daily campaign activity statistics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daily stats
 */
router.get('/daily-stats', AnalyticsController.getDailyStats);

/**
 * @swagger
 * /analytics/campaign/{id}:
 *   get:
 *     summary: Get detailed analytics for a specific campaign
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Campaign analytics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CampaignAnalytics'
 */
router.get('/campaign/:id', AnalyticsController.getCampaignAnalytics);

export default router;

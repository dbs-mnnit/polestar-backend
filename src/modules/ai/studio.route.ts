/**
 * @swagger
 * tags:
 *   name: AI Studio
 *   description: Creative AI tools for banner and ad generation
 */

import { Router } from 'express';
import { StudioController } from './studio.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /ai/studio/banner:
 *   post:
 *     summary: Generate marketing banners using AI
 *     tags: [AI Studio]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [prompt]
 *             properties:
 *               prompt: { type: string }
 *     responses:
 *       200:
 *         description: Generated banner URL
 */
router.post('/banner', StudioController.generateBanner);

/**
 * @swagger
 * /ai/studio/ab-tests:
 *   post:
 *     summary: Generate A/B test variations using AI
 *     tags: [AI Studio]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [original]
 *             properties:
 *               original: { type: string }
 *     responses:
 *       200:
 *         description: Variations generated
 */
router.post('/ab-tests', StudioController.generateABTests);

/**
 * @swagger
 * /ai/studio/margin-analysis:
 *   get:
 *     summary: Get profit margin analysis and recommendations
 *     tags: [AI Studio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Margin analysis data
 */
router.get('/margin-analysis', StudioController.getMarginAnalysis);

/**
 * @swagger
 * /ai/studio/demand-prediction:
 *   get:
 *     summary: Get AI demand prediction for products
 *     tags: [AI Studio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Demand prediction data
 */
router.get('/demand-prediction', StudioController.getDemandPrediction);

export default router;

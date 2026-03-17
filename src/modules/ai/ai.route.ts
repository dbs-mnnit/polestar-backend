/**
 * @swagger
 * tags:
 *   name: AI
 *   description: AI-powered marketing and business intelligence
 */

import { Router } from 'express';
import { AIController } from './ai.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /ai/generate-copy:
 *   post:
 *     summary: Generate marketing copy using AI
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [type, details]
 *             properties:
 *               type: { type: string, enum: [email, sms, whatsapp] }
 *               details: { type: string }
 *     responses:
 *       200:
 *         description: Generated copy
 */
router.post('/generate-copy', AIController.generateCopy);

/**
 * @swagger
 * /ai/product-description:
 *   post:
 *     summary: Generate AI-powered product descriptions
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId]
 *             properties:
 *               productId: { type: string }
 *     responses:
 *       200:
 *         description: Generated description
 */
router.post('/product-description', AIController.generateProductDescription);

/**
 * @swagger
 * /ai/smart-pricing/{productId}:
 *   get:
 *     summary: Get AI smart pricing recommendations
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Pricing recommendations
 */
router.get('/smart-pricing/:productId', AIController.getSmartPricing);

/**
 * @swagger
 * /ai/customer-segments:
 *   get:
 *     summary: Get AI customer segmentation analysis
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Segmentation analysis results
 */
router.get('/customer-segments', AIController.getCustomerSegments);

/**
 * @swagger
 * /ai/business-insights:
 *   get:
 *     summary: Get AI weekly business insights digest
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business insights digest
 */
router.get('/business-insights', AIController.getBusinessInsights);

/**
 * @swagger
 * /ai/campaign-insights/{campaignId}:
 *   get:
 *     summary: Get AI campaign performance insights
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: campaignId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Campaign insights
 */
router.get('/campaign-insights/:campaignId', AIController.getCampaignInsights);

export default router;

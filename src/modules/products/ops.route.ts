/**
 * @swagger
 * tags:
 *   name: Operations
 *   description: Inventory management, procurement, and growth analytics
 */

import { Router } from 'express';
import { OpsController } from './ops.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /ops/products:
 *   post:
 *     summary: Add a new product or service
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Product added
 */
router.post('/products', OpsController.addProduct);

/**
 * @swagger
 * /ops/products:
 *   get:
 *     summary: List all products for the business
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of products
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 */
router.get('/products', OpsController.getProducts);

/**
 * @swagger
 * /ops/inventory/analytics:
 *   get:
 *     summary: Get inventory health and turnover analytics
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inventory analytics data
 */
router.get('/inventory/analytics', OpsController.getInventoryAnalytics);

/**
 * @swagger
 * /ops/insights/campaign/{campaignId}:
 *   get:
 *     summary: Get AI insights for a specific campaign
 *     tags: [Operations]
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
router.get('/insights/campaign/:campaignId', OpsController.getCampaignInsights);

/**
 * @swagger
 * /ops/analytics/growth:
 *   get:
 *     summary: Get high-level growth metrics
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Growth data
 */
router.get('/analytics/growth', OpsController.getGrowthMetrics);

/**
 * @swagger
 * /ops/analytics/top-products:
 *   get:
 *     summary: Get best-selling products/services
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of top products
 */
router.get('/analytics/top-products', OpsController.getTopProducts);

/**
 * @swagger
 * /ops/analytics/weekly-report:
 *   get:
 *     summary: Get weekly performance summary
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Weekly report data
 */
router.get('/analytics/weekly-report', OpsController.getWeeklyReport);

/**
 * @swagger
 * /ops/procurement/suggest:
 *   get:
 *     summary: Get AI-suggested purchase orders based on stock levels
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Suggested purchase orders
 */
router.get('/procurement/suggest', OpsController.suggestPurchaseOrders);

/**
 * @swagger
 * /ops/procurement/send/{poId}:
 *   post:
 *     summary: Send a purchase order to the vendor
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: poId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: PO sent
 */
router.post('/procurement/send/:poId', OpsController.sendPurchaseOrder);

/**
 * @swagger
 * /ops/logistics/rates:
 *   get:
 *     summary: Calculate shipping rates for ONDC/Logistics
 *     tags: [Operations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Calculated shipping rates
 */
router.get('/logistics/rates', OpsController.calculateShippingRates);

export default router;

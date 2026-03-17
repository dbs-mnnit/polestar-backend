/**
 * @swagger
 * tags:
 *   name: Storefront
 *   description: Public-facing business pages and e-commerce storefronts
 */

import { Router } from 'express';
import { StorefrontController } from './storefront.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * @swagger
 * /storefront/setup:
 *   post:
 *     summary: Configure storefront branding, SEO and social links
 *     tags: [Storefront]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Storefront'
 *     responses:
 *       200:
 *         description: Storefront updated
 */
router.post('/setup', protect, restrictTo('owner', 'admin'), StorefrontController.setupStorefront);

/**
 * @swagger
 * /storefront/orders/queue:
 *   get:
 *     summary: Get live order queue for the merchant
 *     tags: [Storefront]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending orders
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Order'
 */
router.get('/orders/queue', protect, restrictTo('owner', 'admin'), StorefrontController.getOrderQueue);

/**
 * @swagger
 * /storefront/orders/{id}/status:
 *   patch:
 *     summary: Update order status (accept, ship, etc.)
 *     tags: [Storefront]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string }
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/orders/:id/status', protect, restrictTo('owner', 'admin'), StorefrontController.updateOrderStatus);

/**
 * @swagger
 * /storefront/external/ondc-catalog:
 *   get:
 *     summary: Sync or view ONDC catalog configuration
 *     tags: [Storefront]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: ONDC catalog data
 */
router.get('/external/ondc-catalog', protect, restrictTo('owner', 'admin'), StorefrontController.getONDCCatalog);

/**
 * @swagger
 * /storefront/{slug}:
 *   get:
 *     summary: Get public storefront configuration by slug
 *     tags: [Storefront]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Storefront data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Storefront'
 */
router.get('/:slug', StorefrontController.getStorefront);

/**
 * @swagger
 * /storefront/{slug}/products:
 *   get:
 *     summary: List all products for a specific storefront
 *     tags: [Storefront]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of products
 */
router.get('/:slug/products', StorefrontController.getStorefrontProducts);

/**
 * @swagger
 * /storefront/{slug}/orders:
 *   post:
 *     summary: Place a new order from the public storefront
 *     tags: [Storefront]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Order'
 *     responses:
 *       201:
 *         description: Order placed
 */
router.post('/:slug/orders', StorefrontController.placeOrder);

export default router;

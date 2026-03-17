/**
 * @swagger
 * tags:
 *   name: Vendors
 *   description: Supply chain and procurement management
 */

import { Router } from 'express';
import { VendorController } from './vendor.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /vendors:
 *   post:
 *     summary: Register a new supplier/vendor
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Vendor'
 *     responses:
 *       201:
 *         description: Vendor registered
 */
router.post('/', VendorController.addVendor);

/**
 * @swagger
 * /vendors:
 *   get:
 *     summary: List all suppliers/vendors
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of vendors
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Vendor'
 */
router.get('/', VendorController.getVendors);

/**
 * @swagger
 * /vendors/purchase-orders:
 *   post:
 *     summary: Create a new purchase order for a vendor
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PurchaseOrder'
 *     responses:
 *       201:
 *         description: Purchase order created
 */
router.post('/purchase-orders', VendorController.createPurchaseOrder);

/**
 * @swagger
 * /vendors/purchase-orders:
 *   get:
 *     summary: List all purchase orders
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of purchase orders
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PurchaseOrder'
 */
router.get('/purchase-orders', VendorController.getPurchaseOrders);

export default router;

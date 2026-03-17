/**
 * @swagger
 * tags:
 *   name: Business
 *   description: Business management
 */

import { Router } from 'express';
import { BusinessController } from './business.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createBusinessSchema, updateBusinessSchema } from './business.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(protect);

/**
 * @swagger
 * /business:
 *   post:
 *     summary: Create a new business
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Business'
 *     responses:
 *       201:
 *         description: Business created
 */
router.post('/', restrictTo('owner', 'admin'), validate(createBusinessSchema), BusinessController.createBusiness);

/**
 * @swagger
 * /business:
 *   get:
 *     summary: Get current business details
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Business'
 */
router.get('/', restrictTo('owner', 'admin'), BusinessController.getBusiness);

/**
 * @swagger
 * /business/health-score:
 *   get:
 *     summary: Get business health score
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Health score data
 */
router.get('/health-score', restrictTo('owner', 'admin'), BusinessController.getHealthScore);

/**
 * @swagger
 * /business/staff-incentives:
 *   get:
 *     summary: Get staff incentive reports
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Incentive report
 */
router.get('/staff-incentives', restrictTo('owner', 'admin'), BusinessController.getStaffIncentives);

/**
 * @swagger
 * /business:
 *   put:
 *     summary: Update business details
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Business'
 *     responses:
 *       200:
 *         description: Business updated
 */
router.put('/', restrictTo('owner', 'admin'), validate(updateBusinessSchema), BusinessController.updateBusiness);

export default router;

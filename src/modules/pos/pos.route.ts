/**
 * @swagger
 * tags:
 *   name: POS
 *   description: Point of Sale operations and session management
 */

import { Router } from 'express';
import { POSController } from './pos.controller';
import { validate } from '../../middlewares/validate.middleware';
import { openSessionSchema, closeSessionSchema, processSaleSchema } from './pos.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'staff', 'admin'));

/**
 * @swagger
 * /pos/status:
 *   get:
 *     summary: Get session status
 *     tags: [POS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current session status
 */
router.get('/status', POSController.getSessionStatus);

/**
 * @swagger
 * /pos/sessions/open:
 *   post:
 *     summary: Open a new POS session
 *     tags: [POS]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [openingBalance]
 *             properties:
 *               openingBalance: { type: number }
 *     responses:
 *       201:
 *         description: Session opened
 */
router.post('/sessions/open', validate(openSessionSchema), POSController.openSession);

/**
 * @swagger
 * /pos/sessions/{id}/close:
 *   post:
 *     summary: Close a POS session
 *     tags: [POS]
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
 *             required: [cashActual]
 *             properties:
 *               cashActual: { type: number }
 *               mismatchReason: { type: string }
 *     responses:
 *       200:
 *         description: Session closed
 */
router.post('/sessions/:id/close', validate(closeSessionSchema), POSController.closeSession);

/**
 * @swagger
 * /pos/sales:
 *   post:
 *     summary: Process a new sale
 *     tags: [POS]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Order'
 *     responses:
 *       201:
 *         description: Sale processed
 */
router.post('/sales', validate(processSaleSchema), POSController.processSale);

export default router;

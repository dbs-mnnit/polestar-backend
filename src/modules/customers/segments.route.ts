/**
 * @swagger
 * tags:
 *   name: Segments
 *   description: Dynamic audience segmentation
 */

import { Router } from 'express';
import { SegmentController } from './segment.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /segments:
 *   post:
 *     summary: Create a dynamic audience segment
 *     tags: [Segments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, filters]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               filters: { type: object }
 *     responses:
 *       201:
 *         description: Segment created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Segment'
 */
router.post('/', SegmentController.createSegment);

/**
 * @swagger
 * /segments:
 *   get:
 *     summary: List all audience segments
 *     tags: [Segments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of segments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Segment'
 */
router.get('/', SegmentController.getSegments);

export default router;

/**
 * @swagger
 * tags:
 *   name: Sequences
 *   description: Automated drip marketing sequences
 */

import { Router } from 'express';
import { SequenceController } from './sequence.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /sequences:
 *   post:
 *     summary: Create an automated drip sequence
 *     tags: [Sequences]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Sequence'
 *     responses:
 *       201:
 *         description: Sequence created
 */
router.post('/', SequenceController.createSequence);

/**
 * @swagger
 * /sequences:
 *   get:
 *     summary: List all automated sequences
 *     tags: [Sequences]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of sequences
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Sequence'
 */
router.get('/', SequenceController.getSequences);

export default router;

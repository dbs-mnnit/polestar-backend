/**
 * @swagger
 * tags:
 *   name: Receivables
 *   description: Accounts receivable and debt collection
 */

import { Router } from 'express';
import { ReceivablesController } from './receivables.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createReceivableSchema, recordPaymentSchema } from './receivables.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /receivables:
 *   post:
 *     summary: Create a new receivable/invoice
 *     tags: [Receivables]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Receivable'
 *     responses:
 *       201:
 *         description: Receivable created
 */
router.post('/', validate(createReceivableSchema), ReceivablesController.createReceivable);

/**
 * @swagger
 * /receivables:
 *   get:
 *     summary: List all receivables
 *     tags: [Receivables]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of receivables
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Receivable'
 */
router.get('/', ReceivablesController.getReceivables);

/**
 * @swagger
 * /receivables/aging-buckets:
 *   get:
 *     summary: Get accounts receivable aging report
 *     tags: [Receivables]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Aging bucket data
 */
router.get('/aging-buckets', ReceivablesController.getAgingBuckets);

/**
 * @swagger
 * /receivables/{id}/payments:
 *   post:
 *     summary: Record a payment for a receivable
 *     tags: [Receivables]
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
 *             required: [amount, method]
 *             properties:
 *               amount: { type: number }
 *               method: { type: string, enum: [cash, bank_transfer, online, cheque] }
 *     responses:
 *       200:
 *         description: Payment recorded
 */
router.post('/:id/payments', validate(recordPaymentSchema), ReceivablesController.recordPayment);

export default router;

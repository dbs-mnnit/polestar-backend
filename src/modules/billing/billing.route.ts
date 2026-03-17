/**
 * @swagger
 * tags:
 *   name: Billing
 *   description: Business subscriptions and credit management
 */
import { Router } from 'express';
import { BillingController } from './billing.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /billing/invoices:
 *   get:
 *     summary: Get billing history (invoices/receipts)
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of invoices
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Billing'
 */
router.get('/invoices', BillingController.getInvoices);

/**
 * @swagger
 * /billing/payment-success:
 *   post:
 *     summary: Callback for successful payment (Stripe/Razorpay)
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [transactionId, amount, type]
 *             properties:
 *               transactionId: { type: string }
 *               amount: { type: number }
 *               type: { type: string, enum: [subscription, credits] }
 *     responses:
 *       200:
 *         description: Payment processed
 */
router.post('/payment-success', BillingController.handlePaymentSuccess);

export default router;

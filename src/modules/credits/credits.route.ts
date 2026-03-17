/**
 * @swagger
 * tags:
 *   name: Credits
 *   description: Virtual credit wallet for AI and marketing usage
 */

import { Router } from 'express';
import { CreditsController } from './credits.controller';
import { validate } from '../../middlewares/validate.middleware';
import { purchaseCreditsSchema } from './credits.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /credits:
 *   get:
 *     summary: Get current credit balance and wallet info
 *     tags: [Credits]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wallet details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreditsWallet'
 */
router.get('/', CreditsController.getCredits);

/**
 * @swagger
 * /credits/purchase:
 *   post:
 *     summary: Purchase additional credits
 *     tags: [Credits]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount: { type: number }
 *     responses:
 *       200:
 *         description: Credits purchased
 */
router.post('/purchase', validate(purchaseCreditsSchema), CreditsController.purchaseCredits);

/**
 * @swagger
 * /credits/history:
 *   get:
 *     summary: Get credit transaction history
 *     tags: [Credits]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of transactions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/CreditsTransaction'
 */
router.get('/history', CreditsController.getHistory);

export default router;

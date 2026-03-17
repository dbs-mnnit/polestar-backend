/**
 * @swagger
 * tags:
 *   name: Promotions
 *   description: Dynamic discounts and customer loyalty (StarCoins)
 */

import { Router } from 'express';
import { PromotionsController } from './promotions.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { createCouponSchema, applyCouponSchema } from './promotions.validator';

const router = Router();

router.use(protect);

/**
 * @swagger
 * /promotions/coupons:
 *   post:
 *     summary: Create a new discount coupon
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Coupon'
 *     responses:
 *       201:
 *         description: Coupon created
 */
router.post(
    '/coupons',
    restrictTo('owner', 'admin'),
    validate(createCouponSchema),
    PromotionsController.createCoupon
);

/**
 * @swagger
 * /promotions/coupons:
 *   get:
 *     summary: List all active coupons for the business
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of coupons
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Coupon'
 */
router.get(
    '/coupons',
    restrictTo('owner', 'admin'),
    PromotionsController.getCoupons
);

/**
 * @swagger
 * /promotions/apply:
 *   post:
 *     summary: Apply a coupon code to a cart/checkout
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, orderValue]
 *             properties:
 *               code: { type: string }
 *               orderValue: { type: number }
 *               items: { type: array, items: { type: string }, description: item IDs }
 *     responses:
 *       200:
 *         description: Discount applied
 */
router.post(
    '/apply',
    validate(applyCouponSchema),
    PromotionsController.applyCoupon
);

/**
 * @swagger
 * /promotions/analytics:
 *   get:
 *     summary: Get analytics on coupon usage and impact
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Promotion analytics data
 */
router.get(
    '/analytics',
    restrictTo('owner', 'admin'),
    PromotionsController.getPromotionAnalytics
);

/**
 * @swagger
 * /promotions/loyalty/{customerId}:
 *   get:
 *     summary: Get customer loyalty profile and StarCoin balance
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Loyalty profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Loyalty'
 */
router.get(
    '/loyalty/:customerId',
    restrictTo('owner', 'admin'),
    PromotionsController.getCustomerLoyalty
);

/**
 * @swagger
 * /promotions/starcoin-balance:
 *   get:
 *     summary: Get logged-in customer's StarCoin balance
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current balance
 */
router.get(
    '/starcoin-balance',
    PromotionsController.getStarCoinBalance
);

/**
 * @swagger
 * /promotions/coin-settlement:
 *   get:
 *     summary: Get StarCoin settlement history for the business
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Settlement history
 */
router.get(
    '/coin-settlement',
    restrictTo('owner', 'admin'),
    PromotionsController.getCoinSettlement
);

export default router;

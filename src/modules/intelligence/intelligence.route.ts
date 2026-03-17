/**
 * @swagger
 * tags:
 *   name: Intelligence
 *   description: AI-powered business intelligence and growth
 */

import { Router } from 'express';
import { IntelligenceController } from './intelligence.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * @swagger
 * /intelligence/reviews:
 *   post:
 *     summary: Add a customer review
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Review'
 *     responses:
 *       201:
 *         description: Review added
 */
router.post('/reviews', protect, IntelligenceController.addReview);

/**
 * @swagger
 * /intelligence/reviews:
 *   get:
 *     summary: List all reviews
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of reviews
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Review'
 */
router.get('/reviews', protect, IntelligenceController.getReviews);

/**
 * @swagger
 * /intelligence/reviews/{id}/reply:
 *   patch:
 *     summary: Reply to a review
 *     tags: [Intelligence]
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
 *             required: [reply]
 *             properties:
 *               reply: { type: string }
 *     responses:
 *       200:
 *         description: Reply saved
 */
router.patch('/reviews/:id/reply', protect, IntelligenceController.replyToReview);

/**
 * @swagger
 * /intelligence/reviews/stats:
 *   get:
 *     summary: Get review statistics and sentiment analysis
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Review stats data
 */
router.get('/reviews/stats', protect, IntelligenceController.getReviewStats);

/**
 * @swagger
 * /intelligence/credit-score:
 *   get:
 *     summary: Get business credit score analysis
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Credit score data
 */
router.get('/credit-score', protect, IntelligenceController.getCreditScore);

/**
 * @swagger
 * /intelligence/simulation:
 *   post:
 *     summary: Run a business growth simulation
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               adBudget: { type: number }
 *               discountPercent: { type: number }
 *               inventoryLevel: { type: number }
 *     responses:
 *       200:
 *         description: Simulation results
 */
router.post('/simulation', protect, IntelligenceController.runSimulation);

/**
 * @swagger
 * /intelligence/growth-agent/suggest:
 *   post:
 *     summary: Get AI-powered growth experiment suggestions
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Suggested experiments
 */
router.post('/growth-agent/suggest', protect, IntelligenceController.suggestExperiment);

/**
 * @swagger
 * /intelligence/growth-agent/{id}/activate:
 *   patch:
 *     summary: Activate a growth experiment
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Experiment activated
 */
router.patch('/growth-agent/:id/activate', protect, IntelligenceController.activateExperiment);

/**
 * @swagger
 * /intelligence/growth-agent:
 *   get:
 *     summary: List all growth experiments
 *     tags: [Intelligence]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of experiments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/GrowthExperiment'
 */
router.get('/growth-agent', protect, IntelligenceController.getExperiments);

export default router;

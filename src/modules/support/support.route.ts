/**
 * @swagger
 * tags:
 *   name: Support
 *   description: AI-powered customer support and knowledge management
 */

import { Router } from 'express';
import { SupportController } from './support.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * @swagger
 * /support/knowledge:
 *   post:
 *     summary: Add an article or URL to the AI knowledge base
 *     tags: [Support]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/KnowledgeBase'
 *     responses:
 *       201:
 *         description: Article added
 */
router.post('/knowledge', protect, restrictTo('owner', 'admin'), SupportController.addKnowledge);

/**
 * @swagger
 * /support/knowledge:
 *   get:
 *     summary: List all knowledge base articles
 *     tags: [Support]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of articles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/KnowledgeBase'
 */
router.get('/knowledge', protect, restrictTo('owner', 'admin'), SupportController.getKnowledge);

/**
 * @swagger
 * /support/chat:
 *   post:
 *     summary: Interact with the AI support bot
 *     tags: [Support]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message, businessId]
 *             properties:
 *               message: { type: string }
 *               businessId: { type: string }
 *               externalId: { type: string, description: "Unique ID for identifying existing threads (e.g. from WhatsApp/Website)" }
 *     responses:
 *       200:
 *         description: AI response and updated thread
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reply: { type: string }
 *                 thread: { $ref: '#/components/schemas/ChatThread' }
 */
router.post('/chat', SupportController.chat);

export default router;

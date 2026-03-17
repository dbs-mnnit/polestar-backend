/**
 * @swagger
 * tags:
 *   name: CRM
 *   description: Lead management and quotation lifecycle
 */

import { Router } from 'express';
import { CRMController } from './crm.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createLeadSchema, createQuoteSchema } from './crm.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'staff', 'admin'));

/**
 * @swagger
 * /crm/leads:
 *   post:
 *     summary: Create a new lead
 *     tags: [CRM]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Lead'
 *     responses:
 *       201:
 *         description: Lead created
 */
router.post('/leads', validate(createLeadSchema), CRMController.createLead);

/**
 * @swagger
 * /crm/leads:
 *   get:
 *     summary: List all leads for the business
 *     tags: [CRM]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of leads
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Lead'
 */
router.get('/leads', CRMController.getLeads);

/**
 * @swagger
 * /crm/leads/{leadId}/quotes:
 *   post:
 *     summary: Create a quote for a lead
 *     tags: [CRM]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: leadId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Quote'
 *     responses:
 *       201:
 *         description: Quote created
 */
router.post('/leads/:leadId/quotes', validate(createQuoteSchema), CRMController.createQuote);

/**
 * @swagger
 * /crm/quotes:
 *   get:
 *     summary: List all quotes
 *     tags: [CRM]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of quotes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quote'
 */
router.get('/quotes', CRMController.getQuotes);

/**
 * @swagger
 * /crm/quotes/{id}/convert:
 *   post:
 *     summary: Convert a quote to an order/invoice
 *     tags: [CRM]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Quote converted successfully
 */
router.post('/quotes/:id/convert', CRMController.convertQuote);

export default router;

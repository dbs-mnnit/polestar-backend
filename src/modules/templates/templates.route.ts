/**
 * @swagger
 * tags:
 *   name: Templates
 *   description: Message templates for Email, SMS, and WhatsApp
 */

import { Router } from 'express';
import { TemplatesController } from './templates.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createTemplateSchema, updateTemplateSchema } from './templates.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /templates:
 *   post:
 *     summary: Create a new message template
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Template'
 *     responses:
 *       201:
 *         description: Template created
 */
router.post('/', validate(createTemplateSchema), TemplatesController.createTemplate);

/**
 * @swagger
 * /templates:
 *   get:
 *     summary: List all templates
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of templates
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Template'
 */
router.get('/', TemplatesController.getTemplates);

/**
 * @swagger
 * /templates/{id}:
 *   get:
 *     summary: Get template by ID
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Template details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Template'
 */
router.get('/:id', TemplatesController.getTemplateById);

/**
 * @swagger
 * /templates/{id}:
 *   patch:
 *     summary: Update an existing template
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Template'
 *     responses:
 *       200:
 *         description: Template updated
 */
router.patch('/:id', validate(updateTemplateSchema), TemplatesController.updateTemplate);

/**
 * @swagger
 * /templates/{id}:
 *   delete:
 *     summary: Delete a template
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Template deleted
 */
router.delete('/:id', TemplatesController.deleteTemplate);

export default router;

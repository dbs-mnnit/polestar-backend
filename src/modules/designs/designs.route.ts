/**
 * @swagger
 * tags:
 *   name: Designs
 *   description: Marketing creative assets and UI editor states
 */

import { Router } from 'express';
import { DesignsController } from './designs.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /designs:
 *   post:
 *     summary: Create a new marketing design
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Design'
 *     responses:
 *       201:
 *         description: Design created
 */
router.post('/', DesignsController.createDesign);

/**
 * @swagger
 * /designs:
 *   get:
 *     summary: List all designs
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of designs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Design'
 */
router.get('/', DesignsController.getDesigns);

/**
 * @swagger
 * /designs/{id}:
 *   get:
 *     summary: Get design by ID
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Design details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Design'
 */
router.get('/:id', DesignsController.getDesignById);

/**
 * @swagger
 * /designs/{id}:
 *   patch:
 *     summary: Update an existing design
 *     tags: [Designs]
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
 *             $ref: '#/components/schemas/Design'
 *     responses:
 *       200:
 *         description: Design updated
 */
router.patch('/:id', DesignsController.updateDesign);

/**
 * @swagger
 * /designs/{id}:
 *   delete:
 *     summary: Delete a design
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Design deleted
 */
router.delete('/:id', DesignsController.deleteDesign);

export default router;

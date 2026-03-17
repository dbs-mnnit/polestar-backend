/**
 * @swagger
 * tags:
 *   name: Campaigns
 *   description: Marketing campaign orchestration
 */

import { Router } from 'express';
import { CampaignsController } from './campaigns.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createCampaignSchema } from './campaigns.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /campaigns:
 *   post:
 *     summary: Create a new marketing campaign
 *     tags: [Campaigns]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Campaign'
 *     responses:
 *       201:
 *         description: Campaign created
 */
router.post('/', validate(createCampaignSchema), CampaignsController.createCampaign);

/**
 * @swagger
 * /campaigns:
 *   get:
 *     summary: List all campaigns
 *     tags: [Campaigns]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of campaigns
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Campaign'
 */
router.get('/', CampaignsController.getCampaigns);

/**
 * @swagger
 * /campaigns/{id}:
 *   get:
 *     summary: Get campaign by ID
 *     tags: [Campaigns]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Campaign details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Campaign'
 */
router.get('/:id', CampaignsController.getCampaignById);

/**
 * @swagger
 * /campaigns/{id}/launch:
 *   post:
 *     summary: Launch a campaign manually
 *     tags: [Campaigns]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Campaign processing started
 */
router.post('/:id/launch', CampaignsController.launchCampaign);

export default router;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * @swagger
 * /campaigns:
 *   post:
 *     summary: Create a new marketing campaign
 *     tags: [Campaigns]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: List all campaigns
 *     tags: [Campaigns]
 *     security:
 *       - bearerAuth: []
 */
const express_1 = require("express");
const campaigns_controller_1 = require("./campaigns.controller");
const validate_middleware_1 = require("../../middlewares/validate.middleware");
const campaigns_validator_1 = require("./campaigns.validator");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
router.post('/', (0, validate_middleware_1.validate)(campaigns_validator_1.createCampaignSchema), campaigns_controller_1.CampaignsController.createCampaign);
router.get('/', campaigns_controller_1.CampaignsController.getCampaigns);
router.get('/:id', campaigns_controller_1.CampaignsController.getCampaignById);
router.post('/:id/launch', campaigns_controller_1.CampaignsController.launchCampaign);
exports.default = router;

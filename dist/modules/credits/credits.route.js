"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * @swagger
 * /credits/wallet:
 *   get:
 *     summary: Get wallet balance
 *     tags: [Credits]
 *     security:
 *       - bearerAuth: []
 */
const express_1 = require("express");
const credits_controller_1 = require("./credits.controller");
const validate_middleware_1 = require("../../middlewares/validate.middleware");
const credits_validator_1 = require("./credits.validator");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
router.get('/', credits_controller_1.CreditsController.getCredits);
router.post('/purchase', (0, validate_middleware_1.validate)(credits_validator_1.purchaseCreditsSchema), credits_controller_1.CreditsController.purchaseCredits);
router.get('/history', credits_controller_1.CreditsController.getHistory);
exports.default = router;

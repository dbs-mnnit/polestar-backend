"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ai_controller_1 = require("./ai.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
/**
 * @swagger
 * /ai/generate-copy:
 *   post:
 *     summary: Generate marketing copy using AI
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 */
router.post('/generate-copy', ai_controller_1.AIController.generateCopy);
exports.default = router;

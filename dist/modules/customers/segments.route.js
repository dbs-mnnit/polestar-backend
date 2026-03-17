"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const segment_controller_1 = require("./segment.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
/**
 * @swagger
 * /segments:
 *   post:
 *     summary: Create a dynamic audience segment
 *     tags: [Segments]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', segment_controller_1.SegmentController.createSegment);
/**
 * @swagger
 * /segments:
 *   get:
 *     summary: List all audience segments
 *     tags: [Segments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', segment_controller_1.SegmentController.getSegments);
exports.default = router;

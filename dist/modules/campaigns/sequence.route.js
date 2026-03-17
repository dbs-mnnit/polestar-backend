"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sequence_controller_1 = require("./sequence.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
/**
 * @swagger
 * /sequences:
 *   post:
 *     summary: Create an automated drip sequence
 *     tags: [Sequences]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', sequence_controller_1.SequenceController.createSequence);
/**
 * @swagger
 * /sequences:
 *   get:
 *     summary: List all automated sequences
 *     tags: [Sequences]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', sequence_controller_1.SequenceController.getSequences);
exports.default = router;

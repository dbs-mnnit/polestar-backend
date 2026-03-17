"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * @swagger
 * /analytics/overview:
 *   get:
 *     summary: Get performance overview
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 * /analytics/daily-stats:
 *   get:
 *     summary: Get daily campaign statistics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
const express_1 = require("express");
const analytics_controller_1 = require("./analytics.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
router.get('/overview', analytics_controller_1.AnalyticsController.getOverview);
router.get('/daily-stats', analytics_controller_1.AnalyticsController.getDailyStats);
router.get('/campaign/:id', analytics_controller_1.AnalyticsController.getCampaignAnalytics);
exports.default = router;

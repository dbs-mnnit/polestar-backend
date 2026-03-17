"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ops_controller_1 = require("./ops.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
// Inventory & Products
router.post('/products', ops_controller_1.OpsController.addProduct);
router.get('/products', ops_controller_1.OpsController.getProducts);
// AI Insights
router.get('/insights/campaign/:campaignId', ops_controller_1.OpsController.getCampaignInsights);
// Growth Analytics
router.get('/analytics/growth', ops_controller_1.OpsController.getGrowthMetrics);
router.get('/analytics/top-products', ops_controller_1.OpsController.getTopProducts);
router.get('/analytics/weekly-report', ops_controller_1.OpsController.getWeeklyReport);
exports.default = router;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const storefront_controller_1 = require("./storefront.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// MERCHANT ENDPOINTS
router.post('/setup', auth_middleware_1.protect, (0, auth_middleware_1.restrictTo)('retailer', 'admin'), storefront_controller_1.StorefrontController.setupStorefront);
// PUBLIC ENDPOINTS (Customers)
router.get('/:slug', storefront_controller_1.StorefrontController.getStorefront);
router.get('/:slug/products', storefront_controller_1.StorefrontController.getStorefrontProducts);
router.post('/:slug/orders', storefront_controller_1.StorefrontController.placeOrder);
exports.default = router;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * @swagger
 * /billing/invoices:
 *   get:
 *     summary: Get billing history
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 */
const express_1 = require("express");
const billing_controller_1 = require("./billing.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
router.get('/invoices', billing_controller_1.BillingController.getInvoices);
router.post('/payment-success', billing_controller_1.BillingController.handlePaymentSuccess);
exports.default = router;

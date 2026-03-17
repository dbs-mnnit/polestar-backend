"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const support_controller_1 = require("./support.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Knowledge Management (Admin/Merchant only)
router.post('/knowledge', auth_middleware_1.protect, (0, auth_middleware_1.restrictTo)('retailer', 'admin'), support_controller_1.SupportController.addKnowledge);
router.get('/knowledge', auth_middleware_1.protect, (0, auth_middleware_1.restrictTo)('retailer', 'admin'), support_controller_1.SupportController.getKnowledge);
// Public Chat (Used by MSME's customers)
router.post('/chat', support_controller_1.SupportController.chat);
exports.default = router;

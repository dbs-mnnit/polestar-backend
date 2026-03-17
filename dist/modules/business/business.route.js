"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const business_controller_1 = require("./business.controller");
const validate_middleware_1 = require("../../middlewares/validate.middleware");
const business_validator_1 = require("./business.validator");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.protect);
router.post('/', (0, auth_middleware_1.restrictTo)('retailer', 'admin'), (0, validate_middleware_1.validate)(business_validator_1.createBusinessSchema), business_controller_1.BusinessController.createBusiness);
router.get('/', (0, auth_middleware_1.restrictTo)('retailer', 'admin'), business_controller_1.BusinessController.getBusiness);
router.put('/', (0, auth_middleware_1.restrictTo)('retailer', 'admin'), (0, validate_middleware_1.validate)(business_validator_1.updateBusinessSchema), business_controller_1.BusinessController.updateBusiness);
exports.default = router;

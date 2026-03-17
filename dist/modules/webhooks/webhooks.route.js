"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const webhooks_controller_1 = require("./webhooks.controller");
const router = (0, express_1.Router)();
// These endpoints are public but will use signature validation in the service
router.post('/twilio', webhooks_controller_1.WebhooksController.twilio);
router.post('/sendgrid', webhooks_controller_1.WebhooksController.sendgrid);
exports.default = router;

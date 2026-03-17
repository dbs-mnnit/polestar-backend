"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       201:
 *         description: User created
 */
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const validate_middleware_1 = require("../../middlewares/validate.middleware");
const auth_validator_1 = require("./auth.validator");
const rateLimit_middleware_1 = require("../../middlewares/rateLimit.middleware");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.post('/signup', rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.signupSchema), auth_controller_1.AuthController.signup);
router.post('/login', rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.loginSchema), auth_controller_1.AuthController.login);
router.post('/refresh-token', rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.refreshSchema), auth_controller_1.AuthController.refreshToken);
router.post('/forgot-password', rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.forgotPasswordSchema), auth_controller_1.AuthController.forgotPassword);
router.post('/reset-password/:token', rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.resetPasswordSchema), auth_controller_1.AuthController.resetPassword);
router.post('/send-verification-code', auth_middleware_1.protect, rateLimit_middleware_1.authLimiter, auth_controller_1.AuthController.sendVerificationCode);
router.post('/verify-email', auth_middleware_1.protect, rateLimit_middleware_1.authLimiter, (0, validate_middleware_1.validate)(auth_validator_1.verifyEmailSchema), auth_controller_1.AuthController.verifyEmail);
exports.default = router;

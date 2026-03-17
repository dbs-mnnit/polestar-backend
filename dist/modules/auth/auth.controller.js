"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("./auth.service");
const response_1 = require("../../utils/response");
class AuthController {
    static async signup(req, res, next) {
        try {
            const result = await auth_service_1.AuthService.signup(req.body);
            response_1.APIResponse.success(res, result, 'Signup successful', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async login(req, res, next) {
        try {
            const result = await auth_service_1.AuthService.login(req.body);
            response_1.APIResponse.success(res, result, 'Login successful');
        }
        catch (error) {
            next(error);
        }
    }
    static async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;
            const result = await auth_service_1.AuthService.refreshToken(refreshToken);
            response_1.APIResponse.success(res, result, 'Token refreshed');
        }
        catch (error) {
            next(error);
        }
    }
    static async forgotPassword(req, res, next) {
        try {
            await auth_service_1.AuthService.forgotPassword(req.body.email);
            response_1.APIResponse.success(res, null, 'Password reset link sent to email');
        }
        catch (error) {
            next(error);
        }
    }
    static async resetPassword(req, res, next) {
        try {
            await auth_service_1.AuthService.resetPassword(req.params.token, req.body.password);
            response_1.APIResponse.success(res, null, 'Password reset successful');
        }
        catch (error) {
            next(error);
        }
    }
    static async sendVerificationCode(req, res, next) {
        try {
            await auth_service_1.AuthService.sendVerificationCode(req.user.id);
            response_1.APIResponse.success(res, null, 'Verification code sent to email');
        }
        catch (error) {
            next(error);
        }
    }
    static async verifyEmail(req, res, next) {
        try {
            await auth_service_1.AuthService.verifyEmail(req.user.id, req.body.code);
            response_1.APIResponse.success(res, null, 'Email verified successfully');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AuthController = AuthController;

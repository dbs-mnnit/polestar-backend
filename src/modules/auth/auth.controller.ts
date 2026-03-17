import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { APIResponse } from '../../utils/response';

export class AuthController {
    static async signup(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await AuthService.signup(req.body);
            APIResponse.success(res, result, 'Signup successful', 201);
        } catch (error) {
            next(error);
        }
    }

    static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await AuthService.login(req.body);
            APIResponse.success(res, result, 'Login successful');
        } catch (error) {
            next(error);
        }
    }

    static async googleLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { token } = req.body;
            const result = await AuthService.googleLogin(token);
            APIResponse.success(res, result, 'Google login successful');
        } catch (error) {
            next(error);
        }
    }

    static async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { refreshToken } = req.body;
            const result = await AuthService.refreshToken(refreshToken);
            APIResponse.success(res, result, 'Token refreshed');
        } catch (error) {
            next(error);
        }
    }

    static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            await AuthService.forgotPassword(req.body.email);
            APIResponse.success(res, null, 'Password reset link sent to email');
        } catch (error) {
            next(error);
        }
    }

    static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            await AuthService.resetPassword(req.params.token as string, req.body.password);
            APIResponse.success(res, null, 'Password reset successful');
        } catch (error) {
            next(error);
        }
    }

    static async sendVerificationCode(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            await AuthService.sendVerificationCode(req.user!.id);
            APIResponse.success(res, null, 'Verification code sent to email');
        } catch (error) {
            next(error);
        }
    }

    static async verifyEmail(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            await AuthService.verifyEmail(req.user!.id, req.body.code);
            APIResponse.success(res, null, 'Email verified successfully');
        } catch (error) {
            next(error);
        }
    }

    static async completeOnboardingStep(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const { step, data } = req.body;
            const { BusinessService } = require('../business/business.service');
            
            // Map step to next status
            const statusMap: Record<string, string> = {
                'VERIFY': 'VERIFIED',
                'PROFILE': 'PROFILE_COMPLETE',
                'KYC': 'COMPLETED'
            };

            const status = statusMap[step];
            if (!status) throw { statusCode: 400, message: 'Invalid onboarding step' };

            const business = await BusinessService.completeOnboardingStep(req.user!.id, status, data);
            APIResponse.success(res, business, `Onboarding step ${step} completed`);
        } catch (error) {
            next(error);
        }
    }
}

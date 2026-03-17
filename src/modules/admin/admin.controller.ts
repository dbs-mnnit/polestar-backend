import { Request, Response, NextFunction } from 'express';
import { SuperAdminService } from './admin.service';
import { auditLogger } from '../../core/auditLogger';

export class AdminController {
    static async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const stats = await SuperAdminService.getPlatformStats();
            res.status(200).json({ success: true, data: stats });
        } catch (error) {
            next(error);
        }
    }

    static async getBusinesses(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const businesses = await SuperAdminService.getAllBusinesses();
            res.status(200).json({ success: true, data: businesses });
        } catch (error) {
            next(error);
        }
    }

    static async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const users = await SuperAdminService.getAllUsers();
            res.status(200).json({ success: true, data: users });
        } catch (error) {
            next(error);
        }
    }

    static async updateBusinessStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { businessId, status } = req.body;
            const business = await SuperAdminService.updateBusinessStatus(businessId, status);
            res.status(200).json({ success: true, data: business, message: `Business ${status} successfully` });
        } catch (error) {
            next(error);
        }
    }

    static async getInvoices(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const invoices = await SuperAdminService.getAllInvoices();
            res.status(200).json({ success: true, data: invoices });
        } catch (error) {
            next(error);
        }
    }

    static async issueCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { businessId, amount, reason } = req.body;
            const result = await SuperAdminService.issueManualCredits(businessId, amount, reason);

            await auditLogger(req, 'issue_credits', 'Business', businessId, `Issued ${amount} credits`, { amount, reason });

            res.status(200).json({ success: true, data: result, message: 'Credits issued successfully' });
        } catch (error) {
            next(error);
        }
    }

    // Role Management
    static async getRoles(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const roles = await SuperAdminService.getRoles();
            res.status(200).json({ success: true, data: roles });
        } catch (error) {
            next(error);
        }
    }

    static async createRole(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const role = await SuperAdminService.createRole(req.body);
            await auditLogger(req, 'create_role', 'Role', role._id.toString(), `Created role ${role.name}`);
            res.status(201).json({ success: true, data: role });
        } catch (error) {
            next(error);
        }
    }

    // User Role Update
    static async updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userId, role } = req.body;
            const user = await SuperAdminService.updateUserRole(userId, role);
            await auditLogger(req, 'update_user_role', 'User', userId, `Changed role to ${role}`);
            res.status(200).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    }

    // Audit Logs
    static async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const logs = await SuperAdminService.getAuditLogs(req.query);
            res.status(200).json({ success: true, data: logs });
        } catch (error) {
            next(error);
        }
    }
}

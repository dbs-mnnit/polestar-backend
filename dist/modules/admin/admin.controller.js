"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const admin_service_1 = require("./admin.service");
const auditLogger_1 = require("../../core/auditLogger");
class AdminController {
    static async getStats(req, res, next) {
        try {
            const stats = await admin_service_1.SuperAdminService.getPlatformStats();
            res.status(200).json({ success: true, data: stats });
        }
        catch (error) {
            next(error);
        }
    }
    static async getBusinesses(req, res, next) {
        try {
            const businesses = await admin_service_1.SuperAdminService.getAllBusinesses();
            res.status(200).json({ success: true, data: businesses });
        }
        catch (error) {
            next(error);
        }
    }
    static async getUsers(req, res, next) {
        try {
            const users = await admin_service_1.SuperAdminService.getAllUsers();
            res.status(200).json({ success: true, data: users });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateBusinessStatus(req, res, next) {
        try {
            const { businessId, status } = req.body;
            const business = await admin_service_1.SuperAdminService.updateBusinessStatus(businessId, status);
            res.status(200).json({ success: true, data: business, message: `Business ${status} successfully` });
        }
        catch (error) {
            next(error);
        }
    }
    static async getInvoices(req, res, next) {
        try {
            const invoices = await admin_service_1.SuperAdminService.getAllInvoices();
            res.status(200).json({ success: true, data: invoices });
        }
        catch (error) {
            next(error);
        }
    }
    static async issueCredits(req, res, next) {
        try {
            const { businessId, amount, reason } = req.body;
            const result = await admin_service_1.SuperAdminService.issueManualCredits(businessId, amount, reason);
            await (0, auditLogger_1.auditLogger)(req, 'issue_credits', 'Business', businessId, `Issued ${amount} credits`, { amount, reason });
            res.status(200).json({ success: true, data: result, message: 'Credits issued successfully' });
        }
        catch (error) {
            next(error);
        }
    }
    // Role Management
    static async getRoles(req, res, next) {
        try {
            const roles = await admin_service_1.SuperAdminService.getRoles();
            res.status(200).json({ success: true, data: roles });
        }
        catch (error) {
            next(error);
        }
    }
    static async createRole(req, res, next) {
        try {
            const role = await admin_service_1.SuperAdminService.createRole(req.body);
            await (0, auditLogger_1.auditLogger)(req, 'create_role', 'Role', role._id.toString(), `Created role ${role.name}`);
            res.status(201).json({ success: true, data: role });
        }
        catch (error) {
            next(error);
        }
    }
    // User Role Update
    static async updateUserRole(req, res, next) {
        try {
            const { userId, role } = req.body;
            const user = await admin_service_1.SuperAdminService.updateUserRole(userId, role);
            await (0, auditLogger_1.auditLogger)(req, 'update_user_role', 'User', userId, `Changed role to ${role}`);
            res.status(200).json({ success: true, data: user });
        }
        catch (error) {
            next(error);
        }
    }
    // Audit Logs
    static async getAuditLogs(req, res, next) {
        try {
            const logs = await admin_service_1.SuperAdminService.getAuditLogs(req.query);
            res.status(200).json({ success: true, data: logs });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AdminController = AdminController;

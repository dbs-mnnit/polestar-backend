"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("./admin.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const rbac_middleware_1 = require("../../middlewares/rbac.middleware");
const permissions_1 = require("../../config/rbac/permissions");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
// Platform stats
router.get('/stats', (0, rbac_middleware_1.authorize)(permissions_1.Permission.VIEW_PLATFORM_STATS), admin_controller_1.AdminController.getStats);
// Business Management
router.get('/businesses', (0, rbac_middleware_1.authorize)(permissions_1.Permission.MANAGE_BUSINESSES), admin_controller_1.AdminController.getBusinesses);
router.patch('/businesses/status', (0, rbac_middleware_1.authorize)(permissions_1.Permission.MANAGE_BUSINESSES), admin_controller_1.AdminController.updateBusinessStatus);
// User Management
router.get('/users', (0, rbac_middleware_1.authorize)(permissions_1.Permission.MANAGE_USERS), admin_controller_1.AdminController.getUsers);
router.patch('/users/role', (0, rbac_middleware_1.authorize)(permissions_1.Permission.MANAGE_USERS), admin_controller_1.AdminController.updateUserRole);
// Role Management
router.get('/roles', (0, rbac_middleware_1.authorize)(permissions_1.Permission.MANAGE_USERS), admin_controller_1.AdminController.getRoles);
router.post('/roles', (0, rbac_middleware_1.authorize)(permissions_1.Permission.MANAGE_USERS), admin_controller_1.AdminController.createRole);
// Audit Logs
router.get('/audit-logs', (0, rbac_middleware_1.authorize)(permissions_1.Permission.VIEW_PLATFORM_STATS), admin_controller_1.AdminController.getAuditLogs);
// Financial Oversight
router.get('/invoices', (0, rbac_middleware_1.authorize)(permissions_1.Permission.VIEW_PLATFORM_STATS), admin_controller_1.AdminController.getInvoices);
router.post('/credits/issue', (0, rbac_middleware_1.authorize)(permissions_1.Permission.ISSUE_CREDITS), admin_controller_1.AdminController.issueCredits);
exports.default = router;

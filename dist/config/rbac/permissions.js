"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolePermissions = exports.Permission = void 0;
var Permission;
(function (Permission) {
    // Campaign Permissions
    Permission["CREATE_CAMPAIGN"] = "create:campaign";
    Permission["VIEW_CAMPAIGN"] = "view:campaign";
    Permission["DELETE_CAMPAIGN"] = "delete:campaign";
    // Customer Permissions
    Permission["MANAGE_CUSTOMERS"] = "manage:customers";
    Permission["EXPORT_CUSTOMERS"] = "export:customers";
    // Billing Permissions
    Permission["MANAGE_BILLING"] = "manage:billing";
    Permission["VIEW_INVOICES"] = "view:invoices";
    // Admin Permissions (Platform-wide)
    Permission["MANAGE_BUSINESSES"] = "manage:businesses";
    Permission["MANAGE_USERS"] = "manage:users";
    Permission["VIEW_PLATFORM_STATS"] = "view:platform_stats";
    Permission["ISSUE_CREDITS"] = "issue:credits";
})(Permission || (exports.Permission = Permission = {}));
exports.RolePermissions = {
    admin: Object.values(Permission), // Full access
    retailer: [
        Permission.CREATE_CAMPAIGN,
        Permission.VIEW_CAMPAIGN,
        Permission.DELETE_CAMPAIGN,
        Permission.MANAGE_CUSTOMERS,
        Permission.EXPORT_CUSTOMERS,
        Permission.MANAGE_BILLING,
        Permission.VIEW_INVOICES,
    ],
    staff: [
        Permission.VIEW_CAMPAIGN,
        Permission.VIEW_INVOICES,
    ],
    designer: [
        Permission.CREATE_CAMPAIGN,
        Permission.VIEW_CAMPAIGN,
    ],
    analyst: [
        Permission.VIEW_CAMPAIGN,
        Permission.VIEW_INVOICES,
    ],
};

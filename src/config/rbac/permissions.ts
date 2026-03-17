export enum Permission {
    // Campaign Permissions
    CREATE_CAMPAIGN = 'create:campaign',
    VIEW_CAMPAIGN = 'view:campaign',
    DELETE_CAMPAIGN = 'delete:campaign',

    // Customer Permissions
    MANAGE_CUSTOMERS = 'manage:customers',
    EXPORT_CUSTOMERS = 'export:customers',

    // Billing Permissions
    MANAGE_BILLING = 'manage:billing',
    VIEW_INVOICES = 'view:invoices',

    // Admin Permissions (Platform-wide)
    MANAGE_BUSINESSES = 'manage:businesses',
    MANAGE_USERS = 'manage:users',
    VIEW_PLATFORM_STATS = 'view:platform_stats',
    ISSUE_CREDITS = 'issue:credits',
}

export const RolePermissions: Record<string, Permission[]> = {
    admin: Object.values(Permission), // Full access
    owner: [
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

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const rbac_model_1 = require("./rbac.model");
const permissions_1 = require("../../config/rbac/permissions");
const logger_1 = require("../../core/logger");
class SeedService {
    static async initializeRBAC() {
        try {
            // 1. Seed Permissions
            const permissions = Object.entries(permissions_1.Permission).map(([key, slug]) => ({
                name: key.replace(/_/g, ' ').toLowerCase(),
                slug,
                group: slug.split(':')[1] || 'general',
            }));
            for (const p of permissions) {
                await rbac_model_1.PermissionModel.updateOne({ slug: p.slug }, p, { upsert: true });
            }
            // 2. Seed Roles
            for (const [roleName, perms] of Object.entries(permissions_1.RolePermissions)) {
                await rbac_model_1.Role.updateOne({ name: roleName }, {
                    name: roleName,
                    permissions: perms,
                    isSystemRole: true
                }, { upsert: true });
            }
            logger_1.logger.info('✅ RBAC Seeding complete');
        }
        catch (error) {
            logger_1.logger.error(error, '❌ RBAC Seeding failed');
        }
    }
}
exports.SeedService = SeedService;

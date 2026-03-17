import { PermissionModel, Role } from './rbac.model';
import { Permission, RolePermissions } from '../../config/rbac/permissions';
import { logger } from '../../core/logger';

export class SeedService {
    static async initializeRBAC() {
        try {
            // 1. Seed Permissions
            const permissions = Object.entries(Permission).map(([key, slug]) => ({
                name: key.replace(/_/g, ' ').toLowerCase(),
                slug,
                group: slug.split(':')[1] || 'general',
            }));

            for (const p of permissions) {
                await PermissionModel.updateOne({ slug: p.slug }, p, { upsert: true });
            }

            // 2. Seed Roles
            for (const [roleName, perms] of Object.entries(RolePermissions)) {
                await Role.updateOne(
                    { name: roleName },
                    {
                        name: roleName,
                        permissions: perms,
                        isSystemRole: true
                    },
                    { upsert: true }
                );
            }

            logger.info('✅ RBAC Seeding complete');
        } catch (error) {
            logger.error(error, '❌ RBAC Seeding failed');
        }
    }
}

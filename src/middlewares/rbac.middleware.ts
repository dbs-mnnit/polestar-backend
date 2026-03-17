import { Request, Response, NextFunction } from 'express';
import { Permission } from '../config/rbac/permissions';
import { Role } from '../modules/admin/rbac.model';

export const authorize = (requiredPermission: Permission) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // 1. Superadmin has absolute power
        if (req.user.role === 'superadmin') {
            return next();
        }

        try {
            // 2. Fetch role permissions from database
            const roleDoc = await Role.findOne({ name: req.user.role });

            if (!roleDoc || !roleDoc.permissions.includes(requiredPermission)) {
                res.status(403).json({
                    success: false,
                    message: `Forbidden: You do not have the required permission (${requiredPermission})`,
                });
                return;
            }

            next();
        } catch (error) {
            res.status(500).json({ success: false, message: 'Authorization check failed' });
        }
    };
};

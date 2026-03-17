"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = void 0;
const rbac_model_1 = require("../modules/admin/rbac.model");
const authorize = (requiredPermission) => {
    return async (req, res, next) => {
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
            const roleDoc = await rbac_model_1.Role.findOne({ name: req.user.role });
            if (!roleDoc || !roleDoc.permissions.includes(requiredPermission)) {
                res.status(403).json({
                    success: false,
                    message: `Forbidden: You do not have the required permission (${requiredPermission})`,
                });
                return;
            }
            next();
        }
        catch (error) {
            res.status(500).json({ success: false, message: 'Authorization check failed' });
        }
    };
};
exports.authorize = authorize;

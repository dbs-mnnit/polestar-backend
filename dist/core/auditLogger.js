"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditLogger = void 0;
const audit_model_1 = require("../modules/admin/audit.model");
const logger_1 = require("./logger");
const auditLogger = async (req, action, resource, resourceId, description, details) => {
    try {
        if (!req.user)
            return;
        await audit_model_1.AuditLog.create({
            userId: req.user.id,
            action,
            resource,
            resourceId,
            description,
            details,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
        });
    }
    catch (error) {
        logger_1.logger.error(error, 'Failed to save audit log');
    }
};
exports.auditLogger = auditLogger;

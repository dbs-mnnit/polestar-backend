import { Request } from 'express';
import { AuditLog } from '../modules/admin/audit.model';
import { logger } from './logger';

export const auditLogger = async (
    req: Request,
    action: string,
    resource: string,
    resourceId?: string,
    description?: string,
    details?: any
) => {
    try {
        if (!req.user) return;

        await AuditLog.create({
            userId: req.user.id,
            action,
            resource,
            resourceId,
            description,
            details,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
        });
    } catch (error) {
        logger.error(error, 'Failed to save audit log');
    }
};

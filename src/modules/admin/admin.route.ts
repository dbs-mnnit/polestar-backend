/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Platform-wide administration and monitoring
 */

import { Router } from 'express';
import { AdminController } from './admin.controller';
import { protect } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { Permission } from '../../config/rbac/permissions';

const router = Router();

router.use(protect);

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Get platform-wide usage statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Platform stats
 */
router.get('/stats', authorize(Permission.VIEW_PLATFORM_STATS), AdminController.getStats);

/**
 * @swagger
 * /admin/businesses:
 *   get:
 *     summary: List all registered businesses
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of businesses
 */
router.get('/businesses', authorize(Permission.MANAGE_BUSINESSES), AdminController.getBusinesses);

/**
 * @swagger
 * /admin/businesses/status:
 *   patch:
 *     summary: Update business active status
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [businessId, status]
 *             properties:
 *               businessId: { type: string }
 *               status: { type: boolean }
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/businesses/status', authorize(Permission.MANAGE_BUSINESSES), AdminController.updateBusinessStatus);

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List all users on the platform
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/users', authorize(Permission.MANAGE_USERS), AdminController.getUsers);

/**
 * @swagger
 * /admin/users/role:
 *   patch:
 *     summary: Update user platform role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, role]
 *             properties:
 *               userId: { type: string }
 *               role: { type: string }
 *     responses:
 *       200:
 *         description: Role updated
 */
router.patch('/users/role', authorize(Permission.MANAGE_USERS), AdminController.updateUserRole);

/**
 * @swagger
 * /admin/roles:
 *   get:
 *     summary: List available RBAC roles
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 */
router.get('/roles', authorize(Permission.MANAGE_USERS), AdminController.getRoles);

/**
 * @swagger
 * /admin/roles:
 *   post:
 *     summary: Create a new custom role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Role'
 *     responses:
 *       201:
 *         description: Role created
 */
router.post('/roles', authorize(Permission.MANAGE_USERS), AdminController.createRole);

/**
 * @swagger
 * /admin/audit-logs:
 *   get:
 *     summary: View system-wide audit logs
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of audit logs
 */
router.get('/audit-logs', authorize(Permission.VIEW_PLATFORM_STATS), AdminController.getAuditLogs);

/**
 * @swagger
 * /admin/invoices:
 *   get:
 *     summary: View platform financial oversight/invoices
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of invoices
 */
router.get('/invoices', authorize(Permission.VIEW_PLATFORM_STATS), AdminController.getInvoices);

/**
 * @swagger
 * /admin/credits/issue:
 *   post:
 *     summary: Manually issue bonus credits to a business
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [businessId, amount, type]
 *             properties:
 *               businessId: { type: string }
 *               amount: { type: number }
 *               type: { type: string, enum: [general, marketing, ai] }
 *     responses:
 *       200:
 *         description: Credits issued
 */
router.post('/credits/issue', authorize(Permission.ISSUE_CREDITS), AdminController.issueCredits);

export default router;

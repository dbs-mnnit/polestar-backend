/**
 * @swagger
 * tags:
 *   name: Team
 *   description: Team and staff management
 */

import { Router } from 'express';
import { TeamController } from './team.controller';
import { StaffPerformanceController } from './staff-performance.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);

/**
 * @swagger
 * /team/invite:
 *   post:
 *     summary: Invite a new team member
 *     tags: [Team]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, role]
 *             properties:
 *               email: { type: string }
 *               role: { type: string, enum: [admin, staff, designer, analyst] }
 *     responses:
 *       201:
 *         description: Invitation sent
 */
router.post('/invite', restrictTo('owner', 'admin'), TeamController.inviteMember);

/**
 * @swagger
 * /team/accept:
 *   post:
 *     summary: Accept a team invitation
 *     tags: [Team]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token: { type: string }
 *     responses:
 *       200:
 *         description: Invitation accepted
 */
router.post('/accept', TeamController.acceptInvitation);

/**
 * @swagger
 * /team/performance:
 *   get:
 *     summary: Get team performance stats
 *     tags: [Team]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Performance data
 */
router.get('/performance', StaffPerformanceController.getPerformance);

/**
 * @swagger
 * /team/payslips:
 *   post:
 *     summary: Generate payslips for the team
 *     tags: [Team]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [month, year]
 *             properties:
 *               month: { type: number }
 *               year: { type: number }
 *     responses:
 *       200:
 *         description: Payslips generated
 */
router.post('/payslips', restrictTo('owner', 'admin'), StaffPerformanceController.generatePayslips);

export default router;


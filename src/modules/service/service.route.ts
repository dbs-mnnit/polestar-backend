/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Service bookings, appointments, and job cards
 */

import { Router } from 'express';
import { ServiceController } from './service.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createAppointmentSchema, updateJobCardSchema } from './service.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'staff', 'admin'));

/**
 * @swagger
 * /service/appointments:
 *   post:
 *     summary: Book a service appointment
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Appointment'
 *     responses:
 *       201:
 *         description: Appointment booked
 */
router.post('/appointments', validate(createAppointmentSchema), ServiceController.createAppointment);

/**
 * @swagger
 * /service/appointments:
 *   get:
 *     summary: List all appointments
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of appointments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Appointment'
 */
router.get('/appointments', ServiceController.getAppointments);

/**
 * @swagger
 * /service/appointments/{appointmentId}/convert:
 *   post:
 *     summary: Convert an appointment to a job card
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201:
 *         description: Job card created from appointment
 */
router.post('/appointments/:appointmentId/convert', ServiceController.convertToJobCard);

/**
 * @swagger
 * /service/job-cards/{id}:
 *   patch:
 *     summary: Update a job card
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/JobCard'
 *     responses:
 *       200:
 *         description: Job card updated
 */
router.patch('/job-cards/:id', validate(updateJobCardSchema), ServiceController.updateJobCard);

export default router;

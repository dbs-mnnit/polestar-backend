/**
 * @swagger
 * tags:
 *   name: Customers
 *   description: Customer management and lifecycle
 */

import { Router } from 'express';
import { CustomersController } from './customers.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createCustomerSchema, updateCustomerSchema } from './customers.validator';
import { protect, restrictTo } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /customers:
 *   post:
 *     summary: Create a new customer
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Customer'
 *     responses:
 *       201:
 *         description: Customer created
 */
router.post('/', validate(createCustomerSchema), CustomersController.createCustomer);

/**
 * @swagger
 * /customers:
 *   get:
 *     summary: Get all customers with filtering
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: email
 *         schema: { type: string }
 *       - in: query
 *         name: gender
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of customers
 */
router.get('/', CustomersController.getCustomers);

/**
 * @swagger
 * /customers/export-csv:
 *   get:
 *     summary: Export customers as CSV
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file download
 */
router.get('/export-csv', CustomersController.exportCSV);

/**
 * @swagger
 * /customers/{id}:
 *   patch:
 *     summary: Update customer details
 *     tags: [Customers]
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
 *             $ref: '#/components/schemas/Customer'
 *     responses:
 *       200:
 *         description: Customer updated
 */
router.patch('/:id', validate(updateCustomerSchema), CustomersController.updateCustomer);

/**
 * @swagger
 * /customers/{id}:
 *   delete:
 *     summary: Delete a customer
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Customer deleted
 */
router.delete('/:id', CustomersController.deleteCustomer);

/**
 * @swagger
 * /customers/bulk-upload:
 *   post:
 *     summary: Bulk upload customers via CSV
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Upload successful
 */
router.post('/bulk-upload', upload.single('file'), CustomersController.bulkUpload);

export default router;

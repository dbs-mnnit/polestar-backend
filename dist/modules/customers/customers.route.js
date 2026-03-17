"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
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
 */
const express_1 = require("express");
const customers_controller_1 = require("./customers.controller");
const validate_middleware_1 = require("../../middlewares/validate.middleware");
const customers_validator_1 = require("./customers.validator");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const upload_middleware_1 = require("../../middlewares/upload.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect);
router.use((0, auth_middleware_1.restrictTo)('retailer', 'admin'));
router.post('/', (0, validate_middleware_1.validate)(customers_validator_1.createCustomerSchema), customers_controller_1.CustomersController.createCustomer);
router.get('/', customers_controller_1.CustomersController.getCustomers);
router.get('/export-csv', customers_controller_1.CustomersController.exportCSV);
router.patch('/:id', (0, validate_middleware_1.validate)(customers_validator_1.updateCustomerSchema), customers_controller_1.CustomersController.updateCustomer);
router.delete('/:id', customers_controller_1.CustomersController.deleteCustomer);
router.post('/bulk-upload', upload_middleware_1.upload.single('file'), customers_controller_1.CustomersController.bulkUpload);
exports.default = router;

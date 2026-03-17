/**
 * @swagger
 * tags:
 *   name: Finance
 *   description: Expense tracking and financial planning
 */

import { Router } from 'express';
import { FinanceController } from './finance.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(restrictTo('owner', 'admin'));

/**
 * @swagger
 * /finance/expenses:
 *   post:
 *     summary: Add a new expense
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Expense'
 *     responses:
 *       201:
 *         description: Expense added
 */
router.post('/expenses', FinanceController.addExpense);

/**
 * @swagger
 * /finance/expenses:
 *   get:
 *     summary: List all expenses
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of expenses
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Expense'
 */
router.get('/expenses', FinanceController.getExpenses);

/**
 * @swagger
 * /finance/income-statement:
 *   get:
 *     summary: Generate income statement
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Income statement data
 */
router.get('/income-statement', FinanceController.getIncomeStatement);

/**
 * @swagger
 * /finance/cfo-advice:
 *   get:
 *     summary: Get AI-powered CFO advice
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: AI advice text
 */
router.get('/cfo-advice', FinanceController.getCFOAdvice);

/**
 * @swagger
 * /finance/forecast:
 *   get:
 *     summary: Get cash flow forecast
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Forecast data
 */
router.get('/forecast', FinanceController.getCashFlowForecast);

/**
 * @swagger
 * /finance/data-room:
 *   get:
 *     summary: Get investor data room stats
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data room metrics
 */
router.get('/data-room', FinanceController.getDataRoom);

/**
 * @swagger
 * /finance/gst-report:
 *   get:
 *     summary: Generate GST/Tax compliance report
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: GST report data
 */
router.get('/gst-report', FinanceController.getGSTRReport);

/**
 * @swagger
 * /finance/e-invoice/validate/{orderId}:
 *   get:
 *     summary: Validate E-Invoice for an order
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Validation status
 */
router.get('/e-invoice/validate/:orderId', FinanceController.validateEInvoice);

/**
 * @swagger
 * /finance/ocr:
 *   post:
 *     summary: Process expense receipt via OCR
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OCR results
 */
router.post('/ocr', FinanceController.processOCR);

export default router;

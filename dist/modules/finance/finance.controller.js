"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceController = void 0;
const finance_service_1 = require("./finance.service");
const business_service_1 = require("../business/business.service");
const cfo_service_1 = require("./cfo.service");
const response_1 = require("../../utils/response");
class FinanceController {
    static async addExpense(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const expense = await finance_service_1.FinanceService.addExpense(business._id.toString(), req.body);
            response_1.APIResponse.success(res, expense, 'Expense added', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getExpenses(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const expenses = await finance_service_1.FinanceService.getExpenses(business._id.toString(), req.query);
            response_1.APIResponse.success(res, expenses);
        }
        catch (error) {
            next(error);
        }
    }
    static async getIncomeStatement(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const { startDate, endDate } = req.query;
            const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
            const end = endDate ? new Date(endDate) : new Date();
            const statement = await finance_service_1.FinanceService.getIncomeStatement(business._id.toString(), start, end);
            response_1.APIResponse.success(res, statement);
        }
        catch (error) {
            next(error);
        }
    }
    static async getCFOAdvice(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const advice = await cfo_service_1.CFOBotService.getFinancialAdvice(business._id.toString());
            response_1.APIResponse.success(res, advice);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.FinanceController = FinanceController;

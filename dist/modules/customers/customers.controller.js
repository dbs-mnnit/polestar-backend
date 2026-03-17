"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomersController = void 0;
const customers_service_1 = require("./customers.service");
const business_service_1 = require("../business/business.service");
const response_1 = require("../../utils/response");
const fs_1 = __importDefault(require("fs"));
class CustomersController {
    static async createCustomer(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await customers_service_1.CustomersService.createCustomer(business._id.toString(), req.body);
            response_1.APIResponse.success(res, result, 'Customer created', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getCustomers(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const limit = parseInt(req.query.limit) || 50;
            const skip = parseInt(req.query.skip) || 0;
            const result = await customers_service_1.CustomersService.getCustomers(business._id.toString(), req.query, limit, skip);
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async updateCustomer(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await customers_service_1.CustomersService.updateCustomer(business._id.toString(), req.params.id, req.body);
            response_1.APIResponse.success(res, result, 'Customer updated');
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteCustomer(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await customers_service_1.CustomersService.deleteCustomer(business._id.toString(), req.params.id);
            response_1.APIResponse.success(res, result, 'Customer deleted');
        }
        catch (error) {
            next(error);
        }
    }
    static async bulkUpload(req, res, next) {
        try {
            if (!req.file) {
                response_1.APIResponse.error(res, 'No CSV file uploaded', 400);
                return;
            }
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const fileBuffer = fs_1.default.readFileSync(req.file.path);
            const result = await customers_service_1.CustomersService.processBulkUpload(business._id.toString(), fileBuffer);
            response_1.APIResponse.success(res, result, 'CSV import processed');
        }
        catch (error) {
            next(error);
        }
    }
    static async exportCSV(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await customers_service_1.CustomersService.getCSVExport(business._id.toString());
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.CustomersController = CustomersController;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessController = void 0;
const business_service_1 = require("./business.service");
const response_1 = require("../../utils/response");
class BusinessController {
    static async createBusiness(req, res, next) {
        try {
            const result = await business_service_1.BusinessService.createBusiness(req.user.id, req.body);
            response_1.APIResponse.success(res, result, 'Business profile created', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getBusiness(req, res, next) {
        try {
            const result = await business_service_1.BusinessService.getBusiness(req.user.id);
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async updateBusiness(req, res, next) {
        try {
            const result = await business_service_1.BusinessService.updateBusiness(req.user.id, req.body);
            response_1.APIResponse.success(res, result, 'Business profile updated');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.BusinessController = BusinessController;

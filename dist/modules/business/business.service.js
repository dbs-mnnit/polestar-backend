"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessService = void 0;
const business_model_1 = require("./business.model");
class BusinessService {
    static async createBusiness(ownerId, data) {
        const existing = await business_model_1.Business.findOne({ ownerId });
        if (existing) {
            throw { statusCode: 400, message: 'Business profile already exists for this user' };
        }
        return await business_model_1.Business.create({ ...data, ownerId });
    }
    static async getBusiness(ownerId) {
        const business = await business_model_1.Business.findOne({ ownerId });
        if (!business) {
            throw { statusCode: 404, message: 'Business not found' };
        }
        return business;
    }
    static async updateBusiness(ownerId, data) {
        const business = await business_model_1.Business.findOneAndUpdate({ ownerId }, data, {
            new: true,
            runValidators: true,
        });
        if (!business) {
            throw { statusCode: 404, message: 'Business not found' };
        }
        return business;
    }
}
exports.BusinessService = BusinessService;

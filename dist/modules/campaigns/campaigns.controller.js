"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignsController = void 0;
const campaigns_service_1 = require("./campaigns.service");
const business_service_1 = require("../business/business.service");
const response_1 = require("../../utils/response");
class CampaignsController {
    static async createCampaign(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await campaigns_service_1.CampaignsService.createCampaign(business._id.toString(), req.body);
            response_1.APIResponse.success(res, result, 'Campaign created successfully', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getCampaigns(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const limit = parseInt(req.query.limit) || 50;
            const skip = parseInt(req.query.skip) || 0;
            const result = await campaigns_service_1.CampaignsService.getCampaigns(business._id.toString(), limit, skip);
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async getCampaignById(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await campaigns_service_1.CampaignsService.getCampaignById(business._id.toString(), req.params.id);
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async launchCampaign(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await campaigns_service_1.CampaignsService.launchCampaign(business._id.toString(), req.params.id);
            response_1.APIResponse.success(res, result, 'Campaign launched into queue');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.CampaignsController = CampaignsController;

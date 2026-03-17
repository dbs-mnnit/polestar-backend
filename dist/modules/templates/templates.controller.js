"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplatesController = void 0;
const templates_service_1 = require("./templates.service");
const business_service_1 = require("../business/business.service");
class TemplatesController {
    static async createTemplate(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await templates_service_1.TemplatesService.createTemplate(business._id.toString(), req.body);
            res.status(201).json({
                success: true,
                data: result,
                message: 'Template created successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getTemplates(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await templates_service_1.TemplatesService.getTemplates(business._id.toString());
            res.status(200).json({
                success: true,
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getTemplateById(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await templates_service_1.TemplatesService.getTemplateById(business._id.toString(), req.params.id);
            res.status(200).json({
                success: true,
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateTemplate(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await templates_service_1.TemplatesService.updateTemplate(business._id.toString(), req.params.id, req.body);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Template updated successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteTemplate(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await templates_service_1.TemplatesService.deleteTemplate(business._id.toString(), req.params.id);
            res.status(200).json({
                success: true,
                data: result,
                message: 'Template deleted successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.TemplatesController = TemplatesController;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DesignsController = void 0;
const designs_service_1 = require("./designs.service");
const business_service_1 = require("../business/business.service");
class DesignsController {
    static async createDesign(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await designs_service_1.DesignsService.createDesign(business._id.toString(), req.body);
            res.status(201).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async getDesigns(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await designs_service_1.DesignsService.getDesigns(business._id.toString());
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async getDesignById(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await designs_service_1.DesignsService.getDesignById(business._id.toString(), req.params.id);
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateDesign(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await designs_service_1.DesignsService.updateDesign(business._id.toString(), req.params.id, req.body);
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteDesign(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            await designs_service_1.DesignsService.deleteDesign(business._id.toString(), req.params.id);
            res.status(200).json({ success: true, message: 'Design deleted' });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.DesignsController = DesignsController;

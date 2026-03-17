"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudioController = void 0;
const studio_service_1 = require("./studio.service");
const business_service_1 = require("../business/business.service");
class StudioController {
    static async generateBanner(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const { goal } = req.body;
            const banner = await studio_service_1.AIStudioService.generateMarketingBanner(business.name, goal);
            res.status(200).json({ success: true, data: banner });
        }
        catch (error) {
            next(error);
        }
    }
    static async generateABTests(req, res, next) {
        try {
            const { baseCopy } = req.body;
            const variations = await studio_service_1.AIStudioService.generateABTestVariations(baseCopy);
            res.status(200).json({ success: true, data: variations });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.StudioController = StudioController;

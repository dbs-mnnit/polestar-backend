"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIController = void 0;
const ai_service_1 = require("./ai.service");
const business_service_1 = require("../business/business.service");
class AIController {
    static async generateCopy(req, res, next) {
        try {
            const { type, prompt } = req.body;
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const copy = await ai_service_1.AIService.generateCopy(type, prompt, business.name);
            res.status(200).json({
                success: true,
                data: { copy },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AIController = AIController;

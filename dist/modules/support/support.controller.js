"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupportController = void 0;
const support_service_1 = require("./support.service");
const knowledge_model_1 = require("./knowledge.model");
const business_service_1 = require("../business/business.service");
const response_1 = require("../../utils/response");
class SupportController {
    // Knowledge Base Management
    static async addKnowledge(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const kb = await knowledge_model_1.KnowledgeBase.create({ ...req.body, businessId: business._id });
            response_1.APIResponse.success(res, kb, 'Knowledge added', 201);
        }
        catch (error) {
            next(error);
        }
    }
    static async getKnowledge(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const kbs = await knowledge_model_1.KnowledgeBase.find({ businessId: business._id });
            response_1.APIResponse.success(res, kbs);
        }
        catch (error) {
            next(error);
        }
    }
    // Chatbot Interaction
    static async chat(req, res, next) {
        try {
            const { businessId, threadId, message } = req.body;
            const response = await support_service_1.SupportBotService.generateResponse(businessId, threadId, message);
            response_1.APIResponse.success(res, response);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.SupportController = SupportController;

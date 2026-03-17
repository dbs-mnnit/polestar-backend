"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplatesService = void 0;
const templates_model_1 = require("./templates.model");
class TemplatesService {
    static async createTemplate(businessId, data) {
        return await templates_model_1.Template.create({ ...data, businessId });
    }
    static async getTemplates(businessId) {
        return await templates_model_1.Template.find({ businessId }).sort({ createdAt: -1 });
    }
    static async getTemplateById(businessId, templateId) {
        const template = await templates_model_1.Template.findOne({ _id: templateId, businessId });
        if (!template) {
            throw { statusCode: 404, message: 'Template not found' };
        }
        return template;
    }
    static async updateTemplate(businessId, templateId, data) {
        const template = await templates_model_1.Template.findOneAndUpdate({ _id: templateId, businessId }, data, { new: true, runValidators: true });
        if (!template) {
            throw { statusCode: 404, message: 'Template not found' };
        }
        return template;
    }
    static async deleteTemplate(businessId, templateId) {
        const template = await templates_model_1.Template.findOneAndDelete({ _id: templateId, businessId });
        if (!template) {
            throw { statusCode: 404, message: 'Template not found' };
        }
        return template;
    }
}
exports.TemplatesService = TemplatesService;

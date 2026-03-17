import { Template, ITemplate } from './templates.model';

export class TemplatesService {
    static async createTemplate(businessId: string, data: Partial<ITemplate>) {
        return await Template.create({ ...data, businessId });
    }

    static async getTemplates(businessId: string) {
        return await Template.find({ businessId }).sort({ createdAt: -1 });
    }

    static async getTemplateById(businessId: string, templateId: string) {
        const template = await Template.findOne({ _id: templateId, businessId });
        if (!template) {
            throw { statusCode: 404, message: 'Template not found' };
        }
        return template;
    }

    static async updateTemplate(businessId: string, templateId: string, data: Partial<ITemplate>) {
        const template = await Template.findOneAndUpdate(
            { _id: templateId, businessId },
            data,
            { new: true, runValidators: true }
        );
        if (!template) {
            throw { statusCode: 404, message: 'Template not found' };
        }
        return template;
    }

    static async deleteTemplate(businessId: string, templateId: string) {
        const template = await Template.findOneAndDelete({ _id: templateId, businessId });
        if (!template) {
            throw { statusCode: 404, message: 'Template not found' };
        }
        return template;
    }
}

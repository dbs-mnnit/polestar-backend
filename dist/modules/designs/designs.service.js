"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DesignsService = void 0;
const designs_model_1 = require("./designs.model");
class DesignsService {
    static async createDesign(businessId, data) {
        return await designs_model_1.Design.create({ ...data, businessId });
    }
    static async getDesigns(businessId) {
        return await designs_model_1.Design.find({ businessId }).sort({ createdAt: -1 });
    }
    static async getDesignById(businessId, designId) {
        const design = await designs_model_1.Design.findOne({ _id: designId, businessId });
        if (!design)
            throw { statusCode: 404, message: 'Design not found' };
        return design;
    }
    static async updateDesign(businessId, designId, data) {
        const design = await designs_model_1.Design.findOneAndUpdate({ _id: designId, businessId }, data, { new: true, runValidators: true });
        if (!design)
            throw { statusCode: 404, message: 'Design not found' };
        return design;
    }
    static async deleteDesign(businessId, designId) {
        const design = await designs_model_1.Design.findOneAndDelete({ _id: designId, businessId });
        if (!design)
            throw { statusCode: 404, message: 'Design not found' };
        return design;
    }
}
exports.DesignsService = DesignsService;

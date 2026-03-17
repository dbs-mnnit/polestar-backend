import { Design, IDesign } from './designs.model';

export class DesignsService {
    static async createDesign(businessId: string, data: Partial<IDesign>) {
        return await Design.create({ ...data, businessId });
    }

    static async getDesigns(businessId: string) {
        return await Design.find({ businessId }).sort({ createdAt: -1 });
    }

    static async getDesignById(businessId: string, designId: string) {
        const design = await Design.findOne({ _id: designId, businessId });
        if (!design) throw { statusCode: 404, message: 'Design not found' };
        return design;
    }

    static async updateDesign(businessId: string, designId: string, data: Partial<IDesign>) {
        const design = await Design.findOneAndUpdate(
            { _id: designId, businessId },
            data,
            { new: true, runValidators: true }
        );
        if (!design) throw { statusCode: 404, message: 'Design not found' };
        return design;
    }

    static async deleteDesign(businessId: string, designId: string) {
        const design = await Design.findOneAndDelete({ _id: designId, businessId });
        if (!design) throw { statusCode: 404, message: 'Design not found' };
        return design;
    }
}

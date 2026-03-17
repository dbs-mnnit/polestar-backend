import { Segment } from './segment.model';
import { Customer } from './customers.model';

export class SegmentService {
    static async createSegment(businessId: string, data: any) {
        // Calculate audience size based on filters before saving
        const count = await this.calculateAudience(businessId, data.filters);
        return await Segment.create({ ...data, businessId, customerCount: count });
    }

    static async getSegments(businessId: string) {
        return await Segment.find({ businessId }).sort({ createdAt: -1 });
    }

    static async calculateAudience(businessId: string, filters: any): Promise<number> {
        const query: any = { businessId };

        if (filters.gender) query.gender = filters.gender;
        if (filters.countryCode) query.countryCode = filters.countryCode;
        // More complex filters (e.g., age range, purchase history) would be mapped here

        return await Customer.countDocuments(query);
    }
}

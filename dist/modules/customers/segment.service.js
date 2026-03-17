"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SegmentService = void 0;
const segment_model_1 = require("./segment.model");
const customers_model_1 = require("./customers.model");
class SegmentService {
    static async createSegment(businessId, data) {
        // Calculate audience size based on filters before saving
        const count = await this.calculateAudience(businessId, data.filters);
        return await segment_model_1.Segment.create({ ...data, businessId, customerCount: count });
    }
    static async getSegments(businessId) {
        return await segment_model_1.Segment.find({ businessId }).sort({ createdAt: -1 });
    }
    static async calculateAudience(businessId, filters) {
        const query = { businessId };
        if (filters.gender)
            query.gender = filters.gender;
        if (filters.countryCode)
            query.countryCode = filters.countryCode;
        // More complex filters (e.g., age range, purchase history) would be mapped here
        return await customers_model_1.Customer.countDocuments(query);
    }
}
exports.SegmentService = SegmentService;

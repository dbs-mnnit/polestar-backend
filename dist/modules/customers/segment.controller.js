"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SegmentController = void 0;
const segment_service_1 = require("./segment.service");
const business_service_1 = require("../business/business.service");
class SegmentController {
    static async createSegment(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await segment_service_1.SegmentService.createSegment(business._id.toString(), req.body);
            res.status(201).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async getSegments(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await segment_service_1.SegmentService.getSegments(business._id.toString());
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.SegmentController = SegmentController;

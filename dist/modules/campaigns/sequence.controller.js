"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SequenceController = void 0;
const sequence_service_1 = require("./sequence.service");
const business_service_1 = require("../business/business.service");
class SequenceController {
    static async createSequence(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await sequence_service_1.SequenceService.createSequence(business._id.toString(), req.body);
            res.status(201).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async getSequences(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await sequence_service_1.SequenceService.getSequences(business._id.toString());
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.SequenceController = SequenceController;

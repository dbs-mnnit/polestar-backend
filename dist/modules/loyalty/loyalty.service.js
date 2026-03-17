"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoyaltyService = void 0;
const loyalty_model_1 = require("./loyalty.model");
class LoyaltyService {
    static async addPoints(businessId, customerId, points, reason) {
        let loyalty = await loyalty_model_1.Loyalty.findOne({ businessId, customerId });
        if (!loyalty) {
            loyalty = new loyalty_model_1.Loyalty({ businessId, customerId, points: 0, history: [] });
        }
        loyalty.points += points;
        loyalty.history.push({ points, reason, date: new Date() });
        // Simple tier logic
        if (loyalty.points > 5000)
            loyalty.tier = 'platinum';
        else if (loyalty.points > 2000)
            loyalty.tier = 'gold';
        else if (loyalty.points > 500)
            loyalty.tier = 'silver';
        return await loyalty.save();
    }
    static async getLoyaltyStatus(businessId, customerId) {
        return await loyalty_model_1.Loyalty.findOne({ businessId, customerId });
    }
}
exports.LoyaltyService = LoyaltyService;

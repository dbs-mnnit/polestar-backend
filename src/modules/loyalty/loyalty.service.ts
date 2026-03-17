import { Loyalty } from './loyalty.model';

export class LoyaltyService {
    static async addPoints(businessId: string, customerId: string, points: number, reason: string) {
        let loyalty = await Loyalty.findOne({ businessId, customerId });

        if (!loyalty) {
            loyalty = new Loyalty({ businessId, customerId, points: 0, history: [] });
        }

        loyalty.points += points;
        loyalty.history.push({ points, reason, date: new Date() });

        // Simple tier logic
        if (loyalty.points > 5000) loyalty.tier = 'platinum';
        else if (loyalty.points > 2000) loyalty.tier = 'gold';
        else if (loyalty.points > 500) loyalty.tier = 'silver';

        return await loyalty.save();
    }

    static async getLoyaltyStatus(businessId: string, customerId: string) {
        return await Loyalty.findOne({ businessId, customerId });
    }
}

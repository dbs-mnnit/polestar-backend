import { Customer, ICustomer } from '../customers/customers.model';
import { Business, IBusiness } from '../business/business.model';
import mongoose from 'mongoose';

export class LoyaltyService {
    /**
     * Accrues points for a customer based on order amount.
     */
    static async accruePoints(businessId: string, customerId: string, orderAmount: number) {
        const business = await Business.findById(businessId);
        if (!business?.teamConfig?.loyaltyConfig?.enabled) return;

        const customer = await Customer.findById(customerId);
        if (!customer) return;

        const config = business.teamConfig.loyaltyConfig;
        const multiplier = config.tierMultipliers?.[customer.tier || 'bronze'] || 1;
        const pointsToEarn = Math.floor(orderAmount * config.pointsPerCurrency * multiplier);

        if (pointsToEarn <= 0) return;

        customer.loyaltyPoints += pointsToEarn;
        customer.totalPointsEarned += pointsToEarn;
        
        // Update Tier
        this.updateCustomerTier(customer, config.tierThresholds);

        await customer.save();
        return pointsToEarn;
    }

    /**
     * Calculates the value of loyalty points for redemption.
     */
    static async getRedemptionValue(businessId: string, points: number) {
        const business = await Business.findById(businessId);
        const config = business?.teamConfig?.loyaltyConfig;
        if (!config?.enabled) return 0;

        if (points < config.minRedemptionPoints) return 0;

        return points * config.redemptionRate;
    }

    /**
     * Redeems points for a customer.
     */
    static async redeemPoints(businessId: string, customerId: string, points: number) {
        const customer = await Customer.findOne({ _id: customerId, businessId });
        if (!customer || customer.loyaltyPoints < points) {
            throw { statusCode: 400, message: 'Insufficient loyalty points' };
        }

        const business = await Business.findById(businessId);
        const config = business?.teamConfig?.loyaltyConfig;
        if (!config?.enabled) {
            throw { statusCode: 400, message: 'Loyalty program is disabled' };
        }

        customer.loyaltyPoints -= points;
        await customer.save();

        return points * config.redemptionRate;
    }

    private static updateCustomerTier(customer: ICustomer, thresholds: any) {
        const total = customer.totalPointsEarned;
        if (total >= thresholds.platinum) {
            customer.tier = 'platinum';
        } else if (total >= thresholds.gold) {
            customer.tier = 'gold';
        } else if (total >= thresholds.silver) {
            customer.tier = 'silver';
        } else {
            customer.tier = 'bronze';
        }
    }
}

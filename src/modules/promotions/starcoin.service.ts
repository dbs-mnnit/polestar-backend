import { User } from '../auth/auth.model';
import { Business } from '../business/business.model';
import { CoinTransaction } from './coin-transaction.model';
import mongoose from 'mongoose';

export class StarCoinService {
    /**
     * Awards StarCoins to a customer for a purchase.
     */
    static async awardCoins(customerId: string, businessId: string, orderAmount: number, orderId?: string) {
        const business = await Business.findById(businessId);
        if (!business?.teamConfig?.starCoinConfig?.canIssueCoins) return;

        const config = business.teamConfig.starCoinConfig;
        const coinsToAward = Math.floor(orderAmount * config.earnRate);

        if (coinsToAward <= 0) return;

        // Atomic update to user balance
        await User.findByIdAndUpdate(customerId, { 
            $inc: { starCoinBalance: coinsToAward } 
        });

        // Log transaction
        await CoinTransaction.create({
            customerId,
            type: 'EARN',
            amount: coinsToAward,
            businessId,
            orderId,
            status: 'COMPLETED',
            description: `Earned from purchase at ${business.name}`
        });

        return coinsToAward;
    }

    /**
     * Redeems StarCoins for a discount.
     */
    static async redeemCoins(customerId: string, businessId: string, coinAmount: number, orderId?: string) {
        const business = await Business.findById(businessId);
        if (!business?.teamConfig?.starCoinConfig?.acceptsCoins) {
            throw { statusCode: 400, message: 'Merchant does not accept StarCoins' };
        }

        const user = await User.findById(customerId);
        if (!user || user.starCoinBalance < coinAmount) {
            throw { statusCode: 400, message: 'Insufficient StarCoin balance' };
        }

        // Deduct from global wallet
        await User.findByIdAndUpdate(customerId, { 
            $inc: { starCoinBalance: -coinAmount } 
        });

        // Log redemption transaction
        // This is a "Debit" for the customer but a "Pending Credit" for the merchant from the platform
        await CoinTransaction.create({
            customerId,
            type: 'REDEEM',
            amount: coinAmount,
            businessId,
            orderId,
            status: 'COMPLETED',
            description: `Redeemed for discount at ${business.name}`
        });

        // For this demo: 1 StarCoin = 1 Currency Unit (Robustness would require exchange rate config)
        return coinAmount;
    }

    /**
     * Generates a settlement report for a merchant based on coins they accepted.
     */
    static async getSettlementReport(businessId: string) {
        const redemptions = await CoinTransaction.aggregate([
            {
                $match: {
                    businessId: new mongoose.Types.ObjectId(businessId),
                    type: 'REDEEM',
                    status: 'COMPLETED'
                }
            },
            {
                $group: {
                    _id: null,
                    totalCoinsAccepted: { $sum: "$amount" },
                    transactionCount: { $sum: 1 }
                }
            }
        ]);

        const result = redemptions[0] || { totalCoinsAccepted: 0, transactionCount: 0 };
        
        return {
            businessId,
            ...result,
            payableAmount: result.totalCoinsAccepted, // 1:1 settlement ratio for simplicity
            currency: 'INR'
        };
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreditsService = void 0;
const credits_model_1 = require("./credits.model");
class CreditsService {
    static async getWallet(businessId) {
        let wallet = await credits_model_1.CreditsWallet.findOne({ businessId });
        if (!wallet) {
            wallet = await credits_model_1.CreditsWallet.create({ businessId, balance: 0 });
        }
        return wallet;
    }
    static async purchaseCredits(businessId, amount) {
        const wallet = await this.getWallet(businessId);
        wallet.balance += amount;
        await wallet.save();
        await credits_model_1.CreditsTransaction.create({
            businessId,
            type: 'purchase',
            amount,
            description: `Purchased ${amount} credits`,
        });
        return wallet;
    }
    static async getHistory(businessId, limit = 50, skip = 0) {
        return await credits_model_1.CreditsTransaction.find({ businessId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);
    }
    static async calculateRequiredCredits(channel, count) {
        const multiplier = {
            email: 1,
            sms: 5,
            whatsapp: 10,
        };
        return count * (multiplier[channel] || 1);
    }
    static async reserveCredits(businessId, channel, audienceSize) {
        const required = await this.calculateRequiredCredits(channel, audienceSize);
        // Using FindOneAndUpdate for atomicity on balance deduction
        const wallet = await credits_model_1.CreditsWallet.findOneAndUpdate({ businessId, balance: { $gte: required } }, { $inc: { balance: -required } }, { new: true });
        if (!wallet) {
            throw { statusCode: 402, message: `Insufficient credits. Required: ${required}` };
        }
        await credits_model_1.CreditsTransaction.create({
            businessId,
            type: 'usage',
            amount: -required,
            description: `Reserved credits for ${audienceSize} ${channel} messages`,
        });
        return wallet;
    }
    static async addCredits(businessId, amount) {
        const wallet = await this.getWallet(businessId);
        wallet.balance += amount;
        await wallet.save();
        await credits_model_1.CreditsTransaction.create({
            businessId,
            type: 'purchase',
            amount,
            description: `Added ${amount} credits via billing`,
        });
        return wallet;
    }
}
exports.CreditsService = CreditsService;

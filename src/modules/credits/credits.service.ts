import { CreditsWallet, CreditsTransaction } from './credits.model';

export class CreditsService {
    static async getWallet(businessId: string) {
        let wallet = await CreditsWallet.findOne({ businessId });
        if (!wallet) {
            wallet = await CreditsWallet.create({ businessId, balance: 0 });
        }
        return wallet;
    }

    static async purchaseCredits(businessId: string, amount: number) {
        const wallet = await this.getWallet(businessId);
        wallet.balance += amount;
        await wallet.save();

        await CreditsTransaction.create({
            businessId,
            type: 'purchase',
            amount,
            description: `Purchased ${amount} credits`,
        });

        return wallet;
    }

    static async getHistory(businessId: string, limit: number = 50, skip: number = 0) {
        return await CreditsTransaction.find({ businessId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);
    }

    static async calculateRequiredCredits(channel: string, count: number): Promise<number> {
        const multiplier: Record<string, number> = {
            email: 1,
            sms: 5,
            whatsapp: 10,
        };
        return count * (multiplier[channel] || 1);
    }

    static async reserveCredits(businessId: string, channel: string, audienceSize: number) {
        const required = await this.calculateRequiredCredits(channel, audienceSize);

        // Using FindOneAndUpdate for atomicity on balance deduction
        const wallet = await CreditsWallet.findOneAndUpdate(
            { businessId, balance: { $gte: required } },
            { $inc: { balance: -required } },
            { new: true }
        );

        if (!wallet) {
            throw { statusCode: 402, message: `Insufficient credits. Required: ${required}` };
        }

        await CreditsTransaction.create({
            businessId,
            type: 'usage',
            amount: -required,
            description: `Reserved credits for ${audienceSize} ${channel} messages`,
        });

        return wallet;
    }

    static async addCredits(businessId: string, amount: number) {
        const wallet = await this.getWallet(businessId);
        wallet.balance += amount;
        await wallet.save();

        await CreditsTransaction.create({
            businessId,
            type: 'purchase',
            amount,
            description: `Added ${amount} credits via billing`,
        });

        return wallet;
    }
}

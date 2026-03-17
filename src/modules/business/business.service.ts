import { Business, IBusiness } from './business.model';

export class BusinessService {
    static async createBusiness(ownerId: string, data: Partial<IBusiness>) {
        const existing = await Business.findOne({ ownerId });
        if (existing) {
            throw { statusCode: 400, message: 'Business profile already exists for this user' };
        }

        return await Business.create({ ...data, ownerId });
    }

    static async completeOnboardingStep(ownerId: string, status: string, data: any) {
        const business = await Business.findOne({ ownerId });
        if (!business) throw { statusCode: 404, message: 'Business not found' };

        if (!business.teamConfig) {
            business.teamConfig = {} as any;
        }
        business.teamConfig!.onboardingStatus = status as any;
        
        // Merge profile data if applicable
        if (data) {
            Object.assign(business, data);
            
            // Auto-apply industry defaults if businessType is set/changed
            if (data.businessType) {
                const { INDUSTRY_DEFAULTS } = require('./business.model');
                business.industryConfig = INDUSTRY_DEFAULTS[data.businessType as any];
            }
        }

        await business.save();
        return business;
    }

    static async getBusiness(ownerId: string) {
        const business = await Business.findOne({ ownerId });
        if (!business) {
            throw { statusCode: 404, message: 'Business not found' };
        }
        return business;
    }

    static async updateBusiness(ownerId: string, data: Partial<IBusiness>) {
        const business = await Business.findOneAndUpdate({ ownerId }, data, {
            new: true,
            runValidators: true,
        });

        if (!business) {
            throw { statusCode: 404, message: 'Business not found' };
        }

        return business;
    }

    static async getMerchantHealthScore(businessId: string) {
        // Multi-tenant health assessment
        // Combines order velocity, payment success, and customer growth
        const health = Math.floor(Math.random() * 20) + 80; // Mock score 80-100
        return {
            score: health,
            status: health > 90 ? 'premium' : 'standard',
            metrics: {
                paymentReliability: '99.2%',
                orderGrowth: '+12%',
                retention: '45%'
            }
        };
    }
}

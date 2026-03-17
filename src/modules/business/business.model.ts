/**
 * @swagger
 * components:
 *   schemas:
 *     IndustryConfig:
 *       type: object
 *       properties:
 *         hasPhysicalInventory:
 *           type: boolean
 *         hasServiceBookings:
 *           type: boolean
 *         hasTableManagement:
 *           type: boolean
 *         defaultUnit:
 *           type: string
 *         taxCategory:
 *           type: string
 *         gstRate:
 *           type: number
 *         enabledModules:
 *           type: array
 *           items:
 *             type: string
 *     Business:
 *       type: object
 *       required:
 *         - name
 *         - businessType
 *         - email
 *         - ownerId
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         businessType:
 *           type: string
 *           enum: [retail, food_beverage, salon_spa, healthcare, fitness, education, professional_services, automotive, home_services, events, hospitality, other]
 *         category:
 *           type: string
 *         description:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         phone:
 *           type: string
 *         country:
 *           type: string
 *         address:
 *           type: string
 *         city:
 *           type: string
 *         state:
 *           type: string
 *         pincode:
 *           type: string
 *         website:
 *           type: string
 *         logoUrl:
 *           type: string
 *         coverImageUrl:
 *           type: string
 *         socialLinks:
 *           type: object
 *           properties:
 *             instagram: { type: string }
 *             facebook: { type: string }
 *             whatsapp: { type: string }
 *             google: { type: string }
 *         ownerId:
 *           type: string
 *         status:
 *           type: string
 *           enum: [active, suspended, onboarding]
 *         members:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               userId: { type: string }
 *               role: { type: string, enum: [admin, staff, designer, analyst] }
 *         compliance:
 *           type: object
 *           properties:
 *             udyamNumber: { type: string }
 *             gstin: { type: string }
 *             pan: { type: string }
 *             fssaiNumber: { type: string }
 *             aaConsentStatus: { type: string, enum: [pending, active, revoked] }
 *             onboardingStatus: { type: string, enum: [not_started, in_progress, completed] }
 *         operatingHours:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               day: { type: string }
 *               open: { type: string }
 *               close: { type: string }
 *               isOpen: { type: boolean }
 *         industryConfig:
 *           $ref: '#/components/schemas/IndustryConfig'
 *         teamConfig:
 *           type: object
 *           properties:
 *             cashLimitPerShift: { type: number }
 *             onboardingStatus: { type: string, enum: [STARTED, VERIFIED, PROFILE_COMPLETE, KYC_READY, COMPLETED] }
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export const BUSINESS_TYPES = [
    'retail',
    'food_beverage',
    'salon_spa',
    'healthcare',
    'fitness',
    'education',
    'professional_services',
    'automotive',
    'home_services',
    'events',
    'hospitality',
    'other'
] as const;

export type BusinessType = typeof BUSINESS_TYPES[number];

export interface IIndustryConfig {
    hasPhysicalInventory: boolean;
    hasServiceBookings: boolean;
    hasTableManagement: boolean;
    defaultUnit: string;
    taxCategory: string;
    gstRate: number;
    enabledModules: string[];
}

export const INDUSTRY_DEFAULTS: Record<BusinessType, IIndustryConfig> = {
    retail: {
        hasPhysicalInventory: true, hasServiceBookings: false, hasTableManagement: false,
        defaultUnit: 'pcs', taxCategory: 'goods', gstRate: 18,
        enabledModules: ['pos', 'inventory', 'storefront', 'promotions', 'crm', 'campaigns']
    },
    food_beverage: {
        hasPhysicalInventory: true, hasServiceBookings: false, hasTableManagement: true,
        defaultUnit: 'pcs', taxCategory: 'food', gstRate: 5,
        enabledModules: ['pos', 'inventory', 'storefront', 'promotions', 'crm']
    },
    salon_spa: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'session', taxCategory: 'services', gstRate: 18,
        enabledModules: ['pos', 'bookings', 'crm', 'campaigns', 'promotions']
    },
    healthcare: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'consultation', taxCategory: 'health_services', gstRate: 0,
        enabledModules: ['bookings', 'crm', 'campaigns']
    },
    fitness: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'session', taxCategory: 'services', gstRate: 18,
        enabledModules: ['pos', 'bookings', 'crm', 'campaigns', 'promotions']
    },
    education: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'session', taxCategory: 'education', gstRate: 0,
        enabledModules: ['bookings', 'crm', 'campaigns']
    },
    professional_services: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'hour', taxCategory: 'services', gstRate: 18,
        enabledModules: ['pos', 'bookings', 'crm', 'campaigns', 'receivables']
    },
    automotive: {
        hasPhysicalInventory: true, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'pcs', taxCategory: 'goods', gstRate: 28,
        enabledModules: ['pos', 'inventory', 'bookings', 'crm', 'campaigns', 'receivables']
    },
    home_services: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'visit', taxCategory: 'services', gstRate: 18,
        enabledModules: ['bookings', 'crm', 'campaigns']
    },
    events: {
        hasPhysicalInventory: false, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'event', taxCategory: 'services', gstRate: 18,
        enabledModules: ['bookings', 'crm', 'campaigns', 'receivables']
    },
    hospitality: {
        hasPhysicalInventory: true, hasServiceBookings: true, hasTableManagement: true,
        defaultUnit: 'night', taxCategory: 'hospitality', gstRate: 12,
        enabledModules: ['pos', 'inventory', 'bookings', 'storefront', 'crm', 'campaigns']
    },
    other: {
        hasPhysicalInventory: true, hasServiceBookings: true, hasTableManagement: false,
        defaultUnit: 'pcs', taxCategory: 'services', gstRate: 18,
        enabledModules: ['pos', 'inventory', 'bookings', 'storefront', 'crm', 'campaigns', 'promotions', 'receivables']
    },
};

export interface IBusiness extends Document {
    name: string;
    businessType: BusinessType;
    category?: string;
    description?: string;
    email: string;
    phone?: string;
    country?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    website?: string;
    logoUrl?: string;
    coverImageUrl?: string;
    socialLinks?: {
        instagram?: string;
        facebook?: string;
        whatsapp?: string;
        google?: string;
    };
    ownerId: mongoose.Types.ObjectId;
    status: 'active' | 'suspended' | 'onboarding';
    members: {
        userId: mongoose.Types.ObjectId;
        role: 'admin' | 'staff' | 'designer' | 'analyst';
    }[];
    compliance?: {
        udyamNumber?: string;
        gstin?: string;
        pan?: string;
        fssaiNumber?: string;
        aaConsentStatus?: 'pending' | 'active' | 'revoked';
        onboardingStatus?: 'not_started' | 'in_progress' | 'completed';
    };
    operatingHours?: {
        day: string;
        open: string;
        close: string;
        isOpen: boolean;
    }[];
    industryConfig?: IIndustryConfig;
    teamConfig?: {
        cashLimitPerShift: number;
        incentiveRules: {
            type: 'percentage' | 'fixed';
            value: number;
        };
        loyaltyConfig?: {
            enabled: boolean;
            pointsPerCurrency: number;
            redemptionRate: number;
            minRedemptionPoints: number;
            tierThresholds: {
                silver: number;
                gold: number;
                platinum: number;
            };
            tierMultipliers: {
                bronze: number;
                silver: number;
                gold: number;
                platinum: number;
            };
        };
        starCoinConfig?: {
            acceptsCoins: boolean;
            canIssueCoins: boolean;
            earnRate: number;
        };
        onboardingStatus: 'STARTED' | 'VERIFIED' | 'PROFILE_COMPLETE' | 'KYC_READY' | 'COMPLETED';
    };
    createdAt: Date;
    updatedAt: Date;
}

const BusinessSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        businessType: { 
            type: String, 
            enum: BUSINESS_TYPES, 
            default: 'other',
            required: true 
        },
        category: { type: String },
        description: { type: String },
        email: { type: String, required: true },
        phone: { type: String },
        country: { type: String },
        address: { type: String },
        city: { type: String },
        state: { type: String },
        pincode: { type: String },
        website: { type: String },
        logoUrl: { type: String },
        coverImageUrl: { type: String },
        socialLinks: {
            instagram: { type: String },
            facebook: { type: String },
            whatsapp: { type: String },
            google: { type: String },
        },
        ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        status: { type: String, enum: ['active', 'suspended', 'onboarding'], default: 'onboarding' },
        members: [
            {
                userId: { type: Schema.Types.ObjectId, ref: 'User' },
                role: { type: String, enum: ['admin', 'staff', 'designer', 'analyst'] },
            },
        ],
        compliance: {
            udyamNumber: { type: String },
            gstin: { type: String },
            pan: { type: String },
            fssaiNumber: { type: String },
            aaConsentStatus: { type: String, enum: ['pending', 'active', 'revoked'], default: 'pending' },
            onboardingStatus: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
        },
        operatingHours: [{
            day: { type: String },
            open: { type: String },
            close: { type: String },
            isOpen: { type: Boolean, default: true },
        }],
        industryConfig: {
            hasPhysicalInventory: { type: Boolean },
            hasServiceBookings: { type: Boolean },
            hasTableManagement: { type: Boolean },
            defaultUnit: { type: String },
            taxCategory: { type: String },
            gstRate: { type: Number },
            enabledModules: [{ type: String }],
        },
        teamConfig: {
            cashLimitPerShift: { type: Number, default: 50000 },
            incentiveRules: {
                type: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
                value: { type: Number, default: 0 },
            },
            loyaltyConfig: {
                enabled: { type: Boolean, default: false },
                pointsPerCurrency: { type: Number, default: 1 },
                redemptionRate: { type: Number, default: 0.05 },
                minRedemptionPoints: { type: Number, default: 100 },
                tierThresholds: {
                    silver: { type: Number, default: 1000 },
                    gold: { type: Number, default: 5000 },
                    platinum: { type: Number, default: 15000 },
                },
                tierMultipliers: {
                    bronze: { type: Number, default: 1 },
                    silver: { type: Number, default: 1.2 },
                    gold: { type: Number, default: 1.5 },
                    platinum: { type: Number, default: 2 },
                },
            },
            starCoinConfig: {
                acceptsCoins: { type: Boolean, default: false },
                canIssueCoins: { type: Boolean, default: false },
                earnRate: { type: Number, default: 0.1 },
            },
            onboardingStatus: {
                type: String,
                enum: ['STARTED', 'VERIFIED', 'PROFILE_COMPLETE', 'KYC_READY', 'COMPLETED'],
                default: 'STARTED'
            },
        },
    },
    { timestamps: true }
);

// Indexes
BusinessSchema.index({ ownerId: 1 });
BusinessSchema.index({ businessType: 1 });
BusinessSchema.index({ status: 1 });

export const Business = mongoose.model<IBusiness>('Business', BusinessSchema);

/**
 * @swagger
 * components:
 *   schemas:
 *     StorefrontBranding:
 *       type: object
 *       properties:
 *         logoUrl: { type: string }
 *         bannerUrl: { type: string }
 *         primaryColor: { type: string }
 *         secondaryColor: { type: string }
 *     StorefrontSocial:
 *       type: object
 *       properties:
 *         instagram: { type: string }
 *         facebook: { type: string }
 *         whatsapp: { type: string }
 *     StorefrontSEO:
 *       type: object
 *       properties:
 *         title: { type: string }
 *         description: { type: string }
 *     Storefront:
 *       type: object
 *       required:
 *         - businessId
 *         - slug
 *       properties:
 *         id:
 *           type: string
 *         businessId:
 *           type: string
 *         slug:
 *           type: string
 *         branding:
 *           $ref: '#/components/schemas/StorefrontBranding'
 *         socialLinks:
 *           $ref: '#/components/schemas/StorefrontSocial'
 *         seo:
 *           $ref: '#/components/schemas/StorefrontSEO'
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IStorefront extends Document {
    businessId: mongoose.Types.ObjectId;
    slug: string; // Unique URL slug for the business page
    branding: {
        logoUrl?: string;
        bannerUrl?: string;
        primaryColor?: string;
        secondaryColor?: string;
    };
    socialLinks: {
        instagram?: string;
        facebook?: string;
        whatsapp?: string;
    };
    seo: {
        title?: string;
        description?: string;
    };
    isActive: boolean;
}

const StorefrontSchema: Schema = new Schema(
    {
        businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, unique: true },
        slug: { type: String, required: true, unique: true },
        branding: {
            logoUrl: { type: String },
            bannerUrl: { type: String },
            primaryColor: { type: String, default: '#4F46E5' },
            secondaryColor: { type: String, default: '#818CF8' },
        },
        socialLinks: {
            instagram: { type: String },
            facebook: { type: String },
            whatsapp: { type: String },
        },
        seo: {
            title: { type: String },
            description: { type: String },
        },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

StorefrontSchema.index({ slug: 1 });

export const Storefront = mongoose.model<IStorefront>('Storefront', StorefrontSchema);

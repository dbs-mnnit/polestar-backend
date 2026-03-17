import { Review } from './review.model';
import { GeminiProvider } from '../../providers/ai/gemini.provider';
import mongoose from 'mongoose';

export class ReviewService {
    private static ai = new GeminiProvider();

    static async addReview(businessId: string, data: any) {
        // Auto-analyze sentiment via AI
        let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
        if (data.text) {
            const result = await this.ai.generateStructuredJSON<{ sentiment: string }>(
                `Classify this review as "positive", "neutral", or "negative": "${data.text}". Respond with JSON: { "sentiment": "..." }`
            );
            if (result?.sentiment) sentiment = result.sentiment as any;
        }
        return await Review.create({ ...data, businessId, sentiment });
    }

    static async getReviews(businessId: string, filters: any = {}) {
        const query: any = { businessId };
        if (filters.rating) query.rating = filters.rating;
        if (filters.sentiment) query.sentiment = filters.sentiment;
        return await Review.find(query).sort({ createdAt: -1 }).limit(50);
    }

    static async replyToReview(reviewId: string, reply: string) {
        return await Review.findByIdAndUpdate(reviewId, { reply, repliedAt: new Date() }, { new: true });
    }

    static async getStats(businessId: string) {
        const reviews = await Review.find({ businessId });
        const total = reviews.length;
        if (total === 0) return { total: 0, avgRating: 0, sentimentBreakdown: {}, nps: 0 };

        const avgRating = reviews.reduce((s, r) => s + r.rating, 0) / total;
        const promoters = reviews.filter(r => r.rating >= 4).length;
        const detractors = reviews.filter(r => r.rating <= 2).length;
        const nps = Math.round(((promoters - detractors) / total) * 100);

        return {
            total,
            avgRating: Math.round(avgRating * 10) / 10,
            sentimentBreakdown: {
                positive: reviews.filter(r => r.sentiment === 'positive').length,
                neutral: reviews.filter(r => r.sentiment === 'neutral').length,
                negative: reviews.filter(r => r.sentiment === 'negative').length,
            },
            nps,
            responseRate: Math.round((reviews.filter(r => r.reply).length / total) * 100),
        };
    }
}

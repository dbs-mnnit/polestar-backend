"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const gemini_provider_1 = require("../../providers/ai/gemini.provider");
class AIService {
    static gemini = new gemini_provider_1.GeminiProvider();
    static async generateCopy(type, prompt, businessName) {
        const fullPrompt = `You are an expert marketing copywriter for a platform called PoleStar. 
        Write a high-converting ${type} message for a business named "${businessName}".
        The merchant's goal is: ${prompt}.
        Make it persuasive, concise, and professional. 
        For email, include a subject line. 
        Include placeholders like {{customer.name}} where appropriate for personalization.`;
        return await this.gemini.generateMarketingCopy(fullPrompt);
    }
}
exports.AIService = AIService;

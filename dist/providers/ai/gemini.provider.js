"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiProvider = void 0;
const generative_ai_1 = require("@google/generative-ai");
const logger_1 = require("../../core/logger");
class GeminiProvider {
    genAI;
    model;
    constructor() {
        this.genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    }
    async generateMarketingCopy(prompt) {
        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        }
        catch (error) {
            logger_1.logger.error(error, 'Gemini copy generation failed');
            return 'Failed to generate copy. Please try again.';
        }
    }
}
exports.GeminiProvider = GeminiProvider;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupportBotService = void 0;
const gemini_provider_1 = require("../../providers/ai/gemini.provider");
const thread_model_1 = require("./thread.model");
const logger_1 = require("../../core/logger");
const vector_service_1 = require("./vector.service");
class SupportBotService {
    static gemini = new gemini_provider_1.GeminiProvider();
    static async generateResponse(businessId, threadId, userMessage) {
        try {
            // 1. Fetch Chat Context
            let thread = await thread_model_1.ChatThread.findOne({ _id: threadId, businessId });
            if (!thread) {
                thread = await thread_model_1.ChatThread.create({ businessId, messages: [] });
            }
            // 2. Fetch Relevant Knowledge (RAG via VectorService)
            const knowledgeBlocks = await vector_service_1.VectorService.searchKnowledge(businessId, userMessage);
            const context = knowledgeBlocks.map(kb => `Title: ${kb.title}\nContent: ${kb.content}`).join('\n\n');
            // 3. Construct AI Prompt
            const prompt = `
            You are an AI Support Assistant for a business. 
            Use the following context to answer the user message accurately and politely.
            If you don't know the answer based on the context, say you'll connect them with a human agent.

            BUSINESS CONTEXT:
            ${context}

            USER MESSAGE:
            ${userMessage}

            PAST CONVERSATION:
            ${thread.messages.slice(-5).map(m => `${m.role}: ${m.content}`).join('\n')}
            `;
            // 4. Call Gemini
            const aiResponse = await this.gemini.generateMarketingCopy(prompt); // Reusing the simple generator
            // 5. Update Thread
            thread.messages.push({ role: 'user', content: userMessage, timestamp: new Date() });
            thread.messages.push({ role: 'model', content: aiResponse, timestamp: new Date() });
            await thread.save();
            return aiResponse;
        }
        catch (error) {
            logger_1.logger.error(error, 'Support Bot failed');
            return "I'm having trouble processing that right now. Please try again later or wait for a human agent.";
        }
    }
}
exports.SupportBotService = SupportBotService;

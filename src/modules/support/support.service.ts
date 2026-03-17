import { GeminiProvider } from '../../providers/ai/gemini.provider';
import { ChatThread } from './thread.model';
import { logger } from '../../core/logger';
import { VectorService } from './vector.service';

export class SupportBotService {
    private static gemini = new GeminiProvider();

    static async generateResponse(businessId: string, threadId: string, userMessage: string) {
        try {
            // 1. Fetch Chat Context
            let thread = await ChatThread.findOne({ _id: threadId, businessId });
            if (!thread) {
                thread = await ChatThread.create({ businessId, messages: [] });
            }

            // 2. Fetch Relevant Knowledge (RAG via VectorService)
            const knowledgeBlocks = await VectorService.searchKnowledge(businessId, userMessage);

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
        } catch (error) {
            logger.error(error, 'Support Bot failed');
            return "I'm having trouble processing that right now. Please try again later or wait for a human agent.";
        }
    }
}

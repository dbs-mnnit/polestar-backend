import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../core/config';
import { logger } from '../../core/logger';

export class GeminiProvider {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    }

    /**
     * Generate free-form text (marketing copy, descriptions, insights)
     */
    async generateText(prompt: string): Promise<string> {
        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            logger.error(error, 'Gemini text generation failed');
            return 'Failed to generate content. Please try again.';
        }
    }

    /**
     * Backward-compatible alias
     */
    async generateMarketingCopy(prompt: string): Promise<string> {
        return this.generateText(prompt);
    }

    /**
     * Generate structured JSON output from a prompt.
     * Parses the response into a typed object.
     */
    async generateStructuredJSON<T = any>(prompt: string): Promise<T | null> {
        try {
            const wrappedPrompt = `${prompt}\n\nIMPORTANT: Respond ONLY with a valid JSON object or array. No markdown, no code fences, no explanatory text.`;
            const result = await this.model.generateContent(wrappedPrompt);
            const response = await result.response;
            const text = response.text().trim();

            // Strip potential markdown code fences
            const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
            return JSON.parse(cleaned) as T;
        } catch (error) {
            logger.error(error, 'Gemini structured JSON generation failed');
            return null;
        }
    }

    /**
     * Multi-turn chat with system instruction and message history.
     */
    async chat(systemInstruction: string, messages: Array<{ role: 'user' | 'model'; content: string }>): Promise<string> {
        try {
            const chat = this.model.startChat({
                history: messages.slice(0, -1).map(m => ({
                    role: m.role,
                    parts: [{ text: m.content }]
                })),
                systemInstruction: { parts: [{ text: systemInstruction }] }
            });

            const lastMessage = messages[messages.length - 1];
            const result = await chat.sendMessage(lastMessage.content);
            const response = await result.response;
            return response.text();
        } catch (error) {
            logger.error(error, 'Gemini chat failed');
            return "I'm having trouble processing that right now. Please try again.";
        }
    }
}

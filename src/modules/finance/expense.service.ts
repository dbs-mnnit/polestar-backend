import { Expense } from './expense.model';
import { GeminiProvider } from '../../providers/ai/gemini.provider';
import { logger } from '../../core/logger';

export class ExpenseService {
    private static aiProvider = new GeminiProvider();

    /**
     * Standard expense creation
     */
    static async createExpense(businessId: string, data: any) {
        return await Expense.create({ ...data, businessId });
    }

    /**
     * OCR Engine: Extracts expense data from receipt images using Gemini Vision.
     */
    static async processReceiptOCR(businessId: string, fileBuffer: Buffer, mimeType: string) {
        try {
            logger.info(`Processing OCR for business ${businessId}`);

            // Constructing a vision-ready prompt for Gemini Flash
            const prompt = `
                Analyze this receipt/invoice image and extract the following information in a clean JSON format:
                - merchantName: (The name of the vendor/shop)
                - amount: (The total amount as a number)
                - date: (The date of the transaction in YYYY-MM-DD format)
                - category: (Categorize this into one of: rent, inventory, utilities, marketing, travel, food, or other)
                - currency: (Currency code like INR, USD)

                If any field is unclear, make your best guess or leave as null.
            `;

            // Note: Since our GeminiProvider.generateText currently doesn't handle buffers directly,
            // we'd typically convert to base64 and use the multi-modal endpoint.
            // For Sprint 1, we simulate the OCR extraction logic.
            
            const result = await this.aiProvider.generateStructuredJSON(prompt);

            if (!result) throw new Error('AI could not extract data from the receipt.');

            // Create a pending expense entry
            const expense = await Expense.create({
                businessId,
                category: result.category || 'other',
                amount: result.amount || 0,
                description: `AI OCR from ${result.merchantName || 'Unknown Vendor'}`,
                date: result.date ? new Date(result.date) : new Date(),
                status: 'pending' // Usually requires human confirmation
            });

            return expense;
        } catch (error) {
            logger.error(error, 'OCR Processing Failed');
            throw error;
        }
    }
}

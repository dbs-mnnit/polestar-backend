import { FinanceService } from '../finance/finance.service';
import { GeminiProvider } from '../../providers/ai/gemini.provider';
import { logger } from '../../core/logger';

export class CFOBotService {
    private static gemini = new GeminiProvider();

    static async getFinancialAdvice(businessId: string) {
        try {
            // Analyze last 3 months
            const endDate = new Date();
            const startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 3);

            const statement = await FinanceService.getIncomeStatement(businessId, startDate, endDate);

            const prompt = `
            You are a highly experienced Virtual CFO for a small business (MSME).
            Analyze the following 3-month financial performance:
            Total Revenue: ${statement.totalRevenue}
            Total Expenses: ${statement.totalExpenses}
            Net Profit: ${statement.netProfit}
            Expense Breakdown: ${JSON.stringify(statement.expenseBreakdown)}

            Provide 4 professional, actionable steps to optimize cash flow, reduce burn, or increase margins.
            Be specific and use the categories provided. Keep the tone encouraging but strictly professional.
            `;

            const advice = await this.gemini.generateMarketingCopy(prompt);
            return advice;
        } catch (error) {
            logger.error(error, 'CFO Bot failed');
            return "Unable to perform financial analysis at this time. Please ensure your expense and revenue logs are up to date.";
        }
    }
}

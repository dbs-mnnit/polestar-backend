"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CFOBotService = void 0;
const finance_service_1 = require("../finance/finance.service");
const gemini_provider_1 = require("../../providers/ai/gemini.provider");
const logger_1 = require("../../core/logger");
class CFOBotService {
    static gemini = new gemini_provider_1.GeminiProvider();
    static async getFinancialAdvice(businessId) {
        try {
            // Analyze last 3 months
            const endDate = new Date();
            const startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 3);
            const statement = await finance_service_1.FinanceService.getIncomeStatement(businessId, startDate, endDate);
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
        }
        catch (error) {
            logger_1.logger.error(error, 'CFO Bot failed');
            return "Unable to perform financial analysis at this time. Please ensure your expense and revenue logs are up to date.";
        }
    }
}
exports.CFOBotService = CFOBotService;

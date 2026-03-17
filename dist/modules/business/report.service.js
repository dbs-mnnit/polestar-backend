"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportService = void 0;
const analytics_service_1 = require("../business/analytics.service");
const cfo_service_1 = require("../finance/cfo.service");
const logger_1 = require("../../core/logger");
class ReportService {
    static async generateWeeklyHealthReport(businessId) {
        try {
            const metrics = await analytics_service_1.AnalyticsService.getGrowthMetrics(businessId, 7);
            const topProducts = await analytics_service_1.AnalyticsService.getTopPerformingProducts(businessId);
            const aiAdvice = await cfo_service_1.CFOBotService.getFinancialAdvice(businessId);
            const report = {
                title: 'Weekly Business Health Report',
                period: 'Last 7 Days',
                metrics,
                topProducts,
                aiAdvice,
                generatedAt: new Date()
            };
            logger_1.logger.info(`📋 Weekly report generated for business ${businessId}`);
            // In a production environment, we would use a library like 'jspdf' or 'puppeteer'
            // to convert this data into a beautiful PDF and send via the message-sender queue.
            return report;
        }
        catch (error) {
            logger_1.logger.error(error, 'Weekly report generation failed');
            return null;
        }
    }
}
exports.ReportService = ReportService;

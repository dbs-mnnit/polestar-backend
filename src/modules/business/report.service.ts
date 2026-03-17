import { AnalyticsService } from '../business/analytics.service';
import { CFOBotService } from '../finance/cfo.service';
import { logger } from '../../core/logger';

export class ReportService {
    static async generateWeeklyHealthReport(businessId: string) {
        try {
            const metrics = await AnalyticsService.getGrowthMetrics(businessId, 7);
            const topProducts = await AnalyticsService.getTopPerformingProducts(businessId);
            const aiAdvice = await CFOBotService.getFinancialAdvice(businessId);

            const report = {
                title: 'Weekly Business Health Report',
                period: 'Last 7 Days',
                metrics,
                topProducts,
                aiAdvice,
                generatedAt: new Date()
            };

            logger.info(`📋 Weekly report generated for business ${businessId}`);

            // In a production environment, we would use a library like 'jspdf' or 'puppeteer'
            // to convert this data into a beautiful PDF and send via the message-sender queue.
            return report;
        } catch (error) {
            logger.error(error, 'Weekly report generation failed');
            return null;
        }
    }
}

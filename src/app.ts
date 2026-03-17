import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.config';
import { config } from './core/config';
import { globalLimiter } from './middlewares/rateLimit.middleware';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './modules/auth/auth.route';
import businessRoutes from './modules/business/business.route';
import customerRoutes from './modules/customers/customers.route';
import campaignRoutes from './modules/campaigns/campaigns.route';
import sequenceRoutes from './modules/campaigns/sequence.route';
import analyticsRoutes from './modules/analytics/analytics.route';
import creditsRoutes from './modules/credits/credits.route';
import subscriptionRoutes from './modules/subscriptions/subscriptions.route';
import templateRoutes from './modules/templates/templates.route';
import designRoutes from './modules/designs/designs.route';
import billingRoutes from './modules/billing/billing.route';
import webhooksRoutes from './modules/webhooks/webhooks.route';
import aiRoutes from './modules/ai/ai.route';
import segmentRoutes from './modules/customers/segments.route';
import teamRoutes from './modules/business/team.route';
import adminRoutes from './modules/admin/admin.route';
import supportRoutes from './modules/support/support.route';
import opsRoutes from './modules/products/ops.route';
import financeRoutes from './modules/finance/finance.route';
import vendorRoutes from './modules/vendors/vendor.route';
import storefrontRoutes from './modules/storefront/storefront.route';
import studioRoutes from './modules/ai/studio.route';
import receivablesRoutes from './modules/receivables/receivables.route';
import posRoutes from './modules/pos/pos.route';
import crmRoutes from './modules/crm/crm.route';
import serviceRoutes from './modules/service/service.route';
import promotionsRoutes from './modules/promotions/promotions.route';
import intelligenceRoutes from './modules/intelligence/intelligence.route';

const app = express();

const heavyLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: { success: false, message: 'Too many heavy requests, please try again in 15 minutes' }
});

app.use(express.static('public'));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Security and utility middlewares
app.use(helmet());
app.use(cors({ origin: true, credentials: true })); // Configure per domain later
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply rate limiting globally
app.use(globalLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ success: true, message: 'Server is healthy' });
});

// Register routes (to be added)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/business', businessRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/sequences', sequenceRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/credits', creditsRoutes);
app.use('/api/v1/subscription', subscriptionRoutes);
app.use('/api/v1/templates', templateRoutes);
app.use('/api/v1/designs', designRoutes);
app.use('/api/v1/billing', billingRoutes);
app.use('/api/v1/webhooks', webhooksRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/segments', segmentRoutes);
app.use('/api/v1/team', teamRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/ops', opsRoutes);
app.use('/api/v1/finance', heavyLimit, financeRoutes);
app.use('/api/v1/vendors', vendorRoutes);
app.use('/api/v1/storefront', storefrontRoutes);
app.use('/api/v1/studio', heavyLimit, studioRoutes);
app.use('/api/v1/receivables', receivablesRoutes);
app.use('/api/v1/pos', posRoutes);
app.use('/api/v1/crm', crmRoutes);
app.use('/api/v1/service', serviceRoutes);
app.use('/api/v1/promotions', promotionsRoutes);
app.use('/api/v1/intelligence', intelligenceRoutes);

// Global Error Handler
app.use(errorHandler);

export { app };

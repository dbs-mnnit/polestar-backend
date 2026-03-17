"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_config_1 = require("./config/swagger.config");
const rateLimit_middleware_1 = require("./middlewares/rateLimit.middleware");
const error_middleware_1 = require("./middlewares/error.middleware");
const auth_route_1 = __importDefault(require("./modules/auth/auth.route"));
const business_route_1 = __importDefault(require("./modules/business/business.route"));
const customers_route_1 = __importDefault(require("./modules/customers/customers.route"));
const campaigns_route_1 = __importDefault(require("./modules/campaigns/campaigns.route"));
const sequence_route_1 = __importDefault(require("./modules/campaigns/sequence.route"));
const analytics_route_1 = __importDefault(require("./modules/analytics/analytics.route"));
const credits_route_1 = __importDefault(require("./modules/credits/credits.route"));
const subscriptions_route_1 = __importDefault(require("./modules/subscriptions/subscriptions.route"));
const templates_route_1 = __importDefault(require("./modules/templates/templates.route"));
const designs_route_1 = __importDefault(require("./modules/designs/designs.route"));
const billing_route_1 = __importDefault(require("./modules/billing/billing.route"));
const webhooks_route_1 = __importDefault(require("./modules/webhooks/webhooks.route"));
const ai_route_1 = __importDefault(require("./modules/ai/ai.route"));
const segments_route_1 = __importDefault(require("./modules/customers/segments.route"));
const team_route_1 = __importDefault(require("./modules/business/team.route"));
const admin_route_1 = __importDefault(require("./modules/admin/admin.route"));
const support_route_1 = __importDefault(require("./modules/support/support.route"));
const ops_route_1 = __importDefault(require("./modules/products/ops.route"));
const finance_route_1 = __importDefault(require("./modules/finance/finance.route"));
const vendor_route_1 = __importDefault(require("./modules/vendors/vendor.route"));
const storefront_route_1 = __importDefault(require("./modules/storefront/storefront.route"));
const studio_route_1 = __importDefault(require("./modules/ai/studio.route"));
const app = (0, express_1.default)();
exports.app = app;
app.use(express_1.default.static('public'));
// Swagger Documentation
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_config_1.swaggerSpec));
// Security and utility middlewares
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: true, credentials: true })); // Configure per domain later
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Apply rate limiting globally
app.use(rateLimit_middleware_1.globalLimiter);
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ success: true, message: 'Server is healthy' });
});
// Register routes (to be added)
app.use('/api/v1/auth', auth_route_1.default);
app.use('/api/v1/business', business_route_1.default);
app.use('/api/v1/customers', customers_route_1.default);
app.use('/api/v1/campaigns', campaigns_route_1.default);
app.use('/api/v1/sequences', sequence_route_1.default);
app.use('/api/v1/analytics', analytics_route_1.default);
app.use('/api/v1/credits', credits_route_1.default);
app.use('/api/v1/subscription', subscriptions_route_1.default);
app.use('/api/v1/templates', templates_route_1.default);
app.use('/api/v1/designs', designs_route_1.default);
app.use('/api/v1/billing', billing_route_1.default);
app.use('/api/v1/webhooks', webhooks_route_1.default);
app.use('/api/v1/ai', ai_route_1.default);
app.use('/api/v1/segments', segments_route_1.default);
app.use('/api/v1/team', team_route_1.default);
app.use('/api/v1/admin', admin_route_1.default);
app.use('/api/v1/support', support_route_1.default);
app.use('/api/v1/ops', ops_route_1.default);
app.use('/api/v1/finance', finance_route_1.default);
app.use('/api/v1/vendors', vendor_route_1.default);
app.use('/api/v1/storefront', storefront_route_1.default);
app.use('/api/v1/studio', studio_route_1.default);
// Global Error Handler
app.use(error_middleware_1.errorHandler);

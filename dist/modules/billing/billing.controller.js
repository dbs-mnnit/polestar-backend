"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const billing_service_1 = require("./billing.service");
const business_service_1 = require("../business/business.service");
const response_1 = require("../../utils/response");
class BillingController {
    static async getInvoices(req, res, next) {
        try {
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await billing_service_1.BillingService.getInvoices(business._id.toString());
            response_1.APIResponse.success(res, result);
        }
        catch (error) {
            next(error);
        }
    }
    static async handlePaymentSuccess(req, res, next) {
        try {
            const { transactionId } = req.body;
            const result = await billing_service_1.BillingService.updatePaymentStatus(transactionId, 'paid');
            response_1.APIResponse.success(res, result, 'Payment confirmed and credits added');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.BillingController = BillingController;

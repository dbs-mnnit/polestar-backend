"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SMSProviderFactory = void 0;
const twilio_1 = __importDefault(require("twilio"));
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
class TwilioSMSProvider {
    client;
    constructor() {
        this.client = (0, twilio_1.default)(config_1.config.TWILIO_ACCOUNT_SID, config_1.config.TWILIO_AUTH_TOKEN);
    }
    async sendSMS(options) {
        try {
            await this.client.messages.create({
                to: options.to,
                from: config_1.config.TWILIO_PHONE_NUMBER,
                body: options.body,
            });
            return true;
        }
        catch (error) {
            logger_1.logger.error(error, `Twilio failed to send SMS to ${options.to}`);
            return false;
        }
    }
}
class AWSSNSProvider {
    async sendSMS(options) {
        // Stub for AWS SNS sending later
        logger_1.logger.info(`Sending SMS via AWS SNS to ${options.to}`);
        return true;
    }
}
class SMSProviderFactory {
    static getProvider() {
        switch (config_1.config.SMS_PROVIDER) {
            case 'twilio':
                return new TwilioSMSProvider();
            case 'aws':
                return new AWSSNSProvider();
            default:
                return new TwilioSMSProvider();
        }
    }
}
exports.SMSProviderFactory = SMSProviderFactory;

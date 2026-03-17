"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppProviderFactory = void 0;
const twilio_1 = __importDefault(require("twilio"));
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
class TwilioWhatsAppProvider {
    client;
    constructor() {
        this.client = (0, twilio_1.default)(config_1.config.TWILIO_ACCOUNT_SID, config_1.config.TWILIO_AUTH_TOKEN);
    }
    async sendWhatsApp(options) {
        try {
            // Twilio requires "whatsapp:" prefix for both sender and receiver
            const to = options.to.startsWith('whatsapp:') ? options.to : `whatsapp:${options.to}`;
            await this.client.messages.create({
                to,
                from: config_1.config.TWILIO_WHATSAPP_NUMBER,
                body: options.body,
            });
            return true;
        }
        catch (error) {
            logger_1.logger.error(error, `Twilio failed to send WhatsApp to ${options.to}`);
            return false;
        }
    }
}
class MetaOfficialProvider {
    async sendWhatsApp(options) {
        // Stub for META Official Cloud API later
        logger_1.logger.info(`Sending WhatsApp via Meta API to ${options.to}`);
        return true;
    }
}
class WhatsAppProviderFactory {
    static getProvider() {
        switch (config_1.config.WHATSAPP_PROVIDER) {
            case 'twilio':
                return new TwilioWhatsAppProvider();
            case 'meta':
                return new MetaOfficialProvider();
            default:
                return new TwilioWhatsAppProvider();
        }
    }
}
exports.WhatsAppProviderFactory = WhatsAppProviderFactory;

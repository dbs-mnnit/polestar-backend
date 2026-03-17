"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailProviderFactory = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
class NodemailerProvider {
    transporter;
    constructor() {
        this.transporter = nodemailer_1.default.createTransport({
            host: config_1.config.SMTP_HOST,
            port: parseInt(config_1.config.SMTP_PORT || '587', 10),
            auth: {
                user: config_1.config.SMTP_USER,
                pass: config_1.config.SMTP_PASS,
            },
        });
    }
    async sendEmail(options) {
        try {
            await this.transporter.sendMail({
                from: '"RetailPulse" <no-reply@retailpulse.com>',
                ...options,
            });
            return true;
        }
        catch (error) {
            logger_1.logger.error(error, `Nodemailer failed to send email to ${options.to}`);
            return false;
        }
    }
}
class SendGridProvider {
    async sendEmail(options) {
        // Stub for Sendgrid implementation later
        logger_1.logger.info(`Sending via Sendgrid to ${options.to}`);
        return true;
    }
}
class EmailProviderFactory {
    static getProvider() {
        switch (config_1.config.EMAIL_PROVIDER) {
            case 'nodemailer':
                return new NodemailerProvider();
            case 'sendgrid':
                return new SendGridProvider();
            default:
                return new NodemailerProvider();
        }
    }
}
exports.EmailProviderFactory = EmailProviderFactory;

import nodemailer from 'nodemailer';
import { config } from '../core/config';
import { logger } from '../core/logger';

export interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

export interface IEmailProvider {
    sendEmail(options: EmailOptions): Promise<boolean>;
}

class NodemailerProvider implements IEmailProvider {
    private transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: config.SMTP_HOST,
            port: parseInt(config.SMTP_PORT || '587', 10),
            auth: {
                user: config.SMTP_USER,
                pass: config.SMTP_PASS,
            },
        });
    }

    async sendEmail(options: EmailOptions): Promise<boolean> {
        try {
            await this.transporter.sendMail({
                from: '"RetailPulse" <no-reply@retailpulse.com>',
                ...options,
            });
            return true;
        } catch (error) {
            logger.error(error, `Nodemailer failed to send email to ${options.to}`);
            return false;
        }
    }
}

class SendGridProvider implements IEmailProvider {
    async sendEmail(options: EmailOptions): Promise<boolean> {
        // Stub for Sendgrid implementation later
        logger.info(`Sending via Sendgrid to ${options.to}`);
        return true;
    }
}

export class EmailProviderFactory {
    static getProvider(): IEmailProvider {
        switch (config.EMAIL_PROVIDER) {
            case 'nodemailer':
                return new NodemailerProvider();
            case 'sendgrid':
                return new SendGridProvider();
            default:
                return new NodemailerProvider();
        }
    }
}

import twilio from 'twilio';
import { config } from '../core/config';
import { logger } from '../core/logger';

export interface SMSOptions {
    to: string; // phone number with country code e.g. +14155552671
    body: string;
}

export interface ISMSProvider {
    sendSMS(options: SMSOptions): Promise<boolean>;
}

class TwilioSMSProvider implements ISMSProvider {
    private client;

    constructor() {
        this.client = twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN);
    }

    async sendSMS(options: SMSOptions): Promise<boolean> {
        try {
            await this.client.messages.create({
                to: options.to,
                from: config.TWILIO_PHONE_NUMBER,
                body: options.body,
            });
            return true;
        } catch (error) {
            logger.error(error, `Twilio failed to send SMS to ${options.to}`);
            return false;
        }
    }
}

class AWSSNSProvider implements ISMSProvider {
    async sendSMS(options: SMSOptions): Promise<boolean> {
        // Stub for AWS SNS sending later
        logger.info(`Sending SMS via AWS SNS to ${options.to}`);
        return true;
    }
}

export class SMSProviderFactory {
    static getProvider(): ISMSProvider {
        switch (config.SMS_PROVIDER) {
            case 'twilio':
                return new TwilioSMSProvider();
            case 'aws':
                return new AWSSNSProvider();
            default:
                return new TwilioSMSProvider();
        }
    }
}

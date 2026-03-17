import twilio from 'twilio';
import { config } from '../core/config';
import { logger } from '../core/logger';

export interface WhatsAppOptions {
    to: string; // phone number e.g +14155552671
    body: string;
    templateName?: string;
}

export interface IWhatsAppProvider {
    sendWhatsApp(options: WhatsAppOptions): Promise<boolean>;
}

class TwilioWhatsAppProvider implements IWhatsAppProvider {
    private client;

    constructor() {
        this.client = twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN);
    }

    async sendWhatsApp(options: WhatsAppOptions): Promise<boolean> {
        try {
            // Twilio requires "whatsapp:" prefix for both sender and receiver
            const to = options.to.startsWith('whatsapp:') ? options.to : `whatsapp:${options.to}`;

            await this.client.messages.create({
                to,
                from: config.TWILIO_WHATSAPP_NUMBER,
                body: options.body,
            });
            return true;
        } catch (error) {
            logger.error(error, `Twilio failed to send WhatsApp to ${options.to}`);
            return false;
        }
    }
}

class MetaOfficialProvider implements IWhatsAppProvider {
    async sendWhatsApp(options: WhatsAppOptions): Promise<boolean> {
        // Stub for META Official Cloud API later
        logger.info(`Sending WhatsApp via Meta API to ${options.to}`);
        return true;
    }
}

export class WhatsAppProviderFactory {
    static getProvider(): IWhatsAppProvider {
        switch (config.WHATSAPP_PROVIDER) {
            case 'twilio':
                return new TwilioWhatsAppProvider();
            case 'meta':
                return new MetaOfficialProvider();
            default:
                return new TwilioWhatsAppProvider();
        }
    }
}

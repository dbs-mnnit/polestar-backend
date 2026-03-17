"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaskingUtils = void 0;
class MaskingUtils {
    /**
     * Masks an email address (e.g., d***y@example.com)
     */
    static maskEmail(email) {
        if (!email || !email.includes('@'))
            return email;
        const [local, domain] = email.split('@');
        if (local.length <= 2)
            return `${local[0]}***@${domain}`;
        return `${local[0]}***${local[local.length - 1]}@${domain}`;
    }
    /**
     * Masks a phone number (e.g., +91******45)
     */
    static maskPhone(phone) {
        if (!phone)
            return phone;
        const visible = 2; // Number of characters visible at start and end
        if (phone.length <= visible * 2)
            return '******';
        return `${phone.substring(0, 3)}******${phone.substring(phone.length - 2)}`;
    }
    /**
     * Recursively masks PII in an object
     */
    static maskObject(obj) {
        if (!obj || typeof obj !== 'object')
            return obj;
        const masked = Array.isArray(obj) ? [...obj] : { ...obj };
        for (const key in masked) {
            if (typeof masked[key] === 'object') {
                masked[key] = this.maskObject(masked[key]);
            }
            else if (typeof masked[key] === 'string') {
                const lowerKey = key.toLowerCase();
                if (lowerKey.includes('email')) {
                    masked[key] = this.maskEmail(masked[key]);
                }
                else if (lowerKey.includes('phone') || lowerKey.includes('mobile')) {
                    masked[key] = this.maskPhone(masked[key]);
                }
                else if (lowerKey.includes('password') || lowerKey.includes('secret') || lowerKey.includes('token')) {
                    masked[key] = '[REDACTED]';
                }
            }
        }
        return masked;
    }
}
exports.MaskingUtils = MaskingUtils;

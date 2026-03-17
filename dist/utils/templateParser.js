"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateParser = void 0;
class TemplateParser {
    static parse(content, data) {
        return content.replace(/\{\{(.+?)\}\}/g, (match, key) => {
            const value = key.trim().split('.').reduce((obj, k) => obj && obj[k], data);
            return value !== undefined ? value : match;
        });
    }
}
exports.TemplateParser = TemplateParser;

export class TemplateParser {
    static parse(content: string, data: Record<string, any>): string {
        return content.replace(/\{\{(.+?)\}\}/g, (match, key) => {
            const value = key.trim().split('.').reduce((obj: any, k: string) => obj && obj[k], data);
            return value !== undefined ? value : match;
        });
    }
}

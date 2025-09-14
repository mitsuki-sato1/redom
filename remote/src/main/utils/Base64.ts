export class Base64 {
    static encodeURL(url: string): string {
        return Buffer.from(url).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    static decodeURL(url: string): string {
        return Buffer.from(url.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    }
}

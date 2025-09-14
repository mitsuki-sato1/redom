
import { Base64 } from "./Base64";
import * as iconv from "iconv-lite";
import * as url from 'url'
import { ConfigModel } from "model/build/ConfigModel";
export class Utils {

    static uuid(): string {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
    static encodeUrl(url: string): string {
        return Base64.encodeURL(url);
    }
    static decodeUrl(url: string): string {
        return Base64.decodeURL(url);
    }
    static newAddrUrl(url: string, config: ConfigModel): string {
        return `${config.baseUrl}?site=${url}`;
    }
    static newUrl(rawUrl: string, config: ConfigModel): string {
        const { navBaseUrl, baseUrl, windowId } = config;
        if (!navBaseUrl) {
            return rawUrl;
        }

        const base = baseUrl ? new URL(baseUrl).origin : navBaseUrl;

        const [urlWithoutHash, hash] = rawUrl.split('#', 2);
        const encoded = this.encodeUrl(urlWithoutHash);
        const finalUrl = hash ? `${encoded}#${hash}` : encoded;

        if (base === '../') {
            return `${base}${windowId}/${finalUrl}`;
        }

        return `${base}/re/${windowId}/${finalUrl}`;
    }

    static urlResolve(from: string, to?: string): string {
        if (!to) {
            return '';
        }

        if (to.startsWith('//')) {
            const protocol = from.startsWith('https:') ? 'https:' : 'http:';
            return protocol + to;
        }

        if (to.startsWith('blob:') || to.startsWith('http:') || to.startsWith('https:')) {
            return to;
        }
        try {
            return url.resolve(from, to);
        } catch (err) {
            return to;
        }
    }

    static async getContent(contentType: string, response: Electron.IncomingMessage) {
        const chunks: Array<any> = [];
        return new Promise((resolve) => {
            response.on('data', (chunk) => {
                chunks.push(chunk);
            });
            response.on('end', () => {
                const buffer = Buffer.concat(chunks);
                let charset = 'utf-8';
                const match = contentType.match(/charset=([^;]+)/i);
                if (match) {
                    charset = match[1].toLowerCase();
                }
                try {
                    const decodedBody = iconv.decode(buffer, charset);
                    resolve(decodedBody);
                } catch (e: any) {
                    resolve(buffer.toString('utf-8'));
                }
            })
        })

    }
}
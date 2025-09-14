import { ConfigModel } from 'model/build/ConfigModel';
import url from 'url';
import { Base64 } from './Base64';
export class Utils {

    static uuid():string{
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    static generateWid():string{
        return this.uuid().split('-').join('').substring(6);

    }

    static toTag(node:Node):string{
        if(!node){
            return '';
        }
        if(node.nodeType==Node.ELEMENT_NODE){
            return (node as Element).localName.toLowerCase();
        }
        if(node.nodeName){
            return node.nodeName.toLowerCase();
        }
        return '';
    }
    static encodeUrl(url:string):string{
        return Base64.encodeURL(url);
    }
    static decodeUrl(url:string):string{
        return Base64.decodeURL(url);
    }
    static newAddrUrl(url:string,config: ConfigModel):string{ 
       return `${config.baseUrl}?site=${url}`;
    }
    static newUrl(rawUrl: string, config: ConfigModel): string {
        const { navBaseUrl, baseUrl, windowId } = config;
        if (!navBaseUrl) {
            return rawUrl;
        }

        const base =baseUrl ? new URL(baseUrl).origin : navBaseUrl;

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
}
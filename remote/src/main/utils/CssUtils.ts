import { ConfigModel } from "model/build/ConfigModel";
import * as cssTree from 'css-tree';
import { Utils } from "./Utils";
export class CssUtils {

    static processText(isStyle: boolean, baseUrl: string, config: ConfigModel, cssText: string) {
        const surrounding = `__fake${new Date().getTime()}__`;
        if (isStyle) {
            cssText = `${surrounding}{${cssText}}`
        }
        const ast = cssTree.parse(cssText);
        const getNewUrl = (url: string) => {
            if (url && !url.toLocaleLowerCase().startsWith('data:')) {
                if (['#', '.'].includes(url)) {
                    return;
                }
                const resolveUrl = Utils.urlResolve(baseUrl, url);
                const targetUrl = Utils.newUrl(resolveUrl, config);
                return targetUrl;
            }
            return url;
        }
        cssTree.walk(ast, (node) => {
            //@ts-ignore
            if (node.type === 'Atrule' && node.name && node.name.toLocaleLowerCase() === 'import' && node?.prelude?.children?.head?.data?.value) {
                //@ts-ignore
                node.prelude.children.head.data.value = getNewUrl(node.prelude.children.head.data.value);
            } else if (node.type === 'Url') {
                //@ts-ignore
                node.value = getNewUrl(node.value);
            }
        });
        if (isStyle) {
            let ret = cssTree.generate(ast);
            return ret.substring(surrounding.length + 1, ret.length - 1);
        } else {
            return cssTree.generate(ast);
        }
    }
}
import { CreateCommentModel, CreateDoctypeModel, CreateElementModel, CreateFrameModel, CreateTextModel } from "model/build/Models";
import { getLogger } from "./common/Logger";
import { NodeRegistry } from "./nodeRegistry";
import { LocalContext } from "./LocalContext";
import { Utils } from "./common/Utils";
import { ClickEventHandler } from "./events/clickEventHandler";
import { MouseEventHandler } from "./events/mouseEventHandler";
import { EventHandler } from "./events/EventHandler";

const log = getLogger("NodeBuilder");
export class NodeBuilder {

    wid: string;
    reg: NodeRegistry;
    context: LocalContext;
    win!: typeof window;
    eventHandlers: any;
    constructor(wid: string) {
        this.wid = wid;
        this.reg = new NodeRegistry(wid);
        this.context = LocalContext.getContext();
        this.eventHandlers = [
            new ClickEventHandler(),
            new MouseEventHandler(),
        ]
    }

    init() {

    }

    doCreateFrame(model: CreateFrameModel) {
        const { sid } = model;
        let frame = this.doCreateElement(model as CreateElementModel);
        if (frame) {
            this.context.putFrame(sid, frame as HTMLIFrameElement | HTMLFrameElement);
        }
    }

    doCreateElement(model: CreateElementModel): Node | null {
        const { tag, attributes, properties, cid, parentId, previousId, hasChildren } = model;
        const win = this.win!;
        let parent: Node | undefined;
        if (parentId) {
            parent = this.reg.get(parentId);
            if (!parent) {
                return null;
            }
        }
        let node: Node | undefined = undefined;
        node = this.reg.get(cid);
        if (node) {
            this._removeNode(node);
            node = undefined;
        }

        node = this._createElement(win, tag);
        this.reg.put(cid, node);

        this._setProps(node as Element, cid, tag, attributes);
        this._setAttrs(node as Element, cid, tag, attributes);

        if (tag === 'html') {
            win.document.removeChild(win.document.documentElement);
            win.document.appendChild(node);
        } else {
            this._appendChild(node, parent!, previousId);
        }
        return node;
    }
    doCreateComment(model: CreateCommentModel) {
        const { cid, text, parentId, previousId } = model;

        let parent = this.reg.get(parentId);
        if (!parent) {
            return;
        }
        let doc = this.win!.document;
        let node = doc.createComment(text);

        this.reg.put(cid, node);
        this._appendChild(node, parent, previousId);
    }
    doCreateText(model: CreateTextModel) {
        const { cid, text, parentId, previousId } = model;

        let parent = this.reg.get(parentId);
        if (!parent) {
            return;
        }
        let doc = this.win!.document;
        let node = doc.createTextNode(text);

        this.reg.put(cid, node);
        this._appendChild(node, parent, previousId);
    }
    _appendChild(node: Node, parent: Node, prevId: string) {
        if (!parent.hasChildNodes()) {
            parent.appendChild(node);
            return;
        }
        let prevNode: Node | undefined;
        if (prevId) {
            prevNode = this.reg.get(prevId);
        }
        try {
            if (prevNode) {
                if (node.previousSibling !== prevNode) {
                    parent.insertBefore(node, prevNode.nextSibling);
                }
            } else {
                if (parent.firstChild !== node) {
                    parent.insertBefore(node, node.firstChild);
                }
            }
        } catch (e: any) {
            console.warn(`An error occurred while inserting node ${this.reg.getCid(node)}: ${e.message}.`);
            parent.appendChild(node);
        }
    }

    _setProps(node: Element, cid: string, tag: string, properties: { name: string, value: string }[]) {
        for (let attr of properties) {
            let { name, value } = attr;
            this._setProp(node, tag, name, value);
        }
    }
    _setProp(node: Element, tag: string, name: string, value: string) {
        try {
            node.setAttribute(name, value);
        } catch (e: any) {
            log.warn(`Failed to set element attribute ${name} to value ${value}: ${e.message}.`)
        }

    }
    _setAttrs(node: Element, cid: string, tag: string, attributes: { name: string, value: string }[]) {
        for (let attr of attributes) {
            let { name, value } = attr;
            this._setAttr(node, tag, name, value);
        }
    }
    _setAttr(node: Element, tag: string, name: string, value: string) {
        try {
            node.setAttribute(name, value);
        } catch (e: any) {
            log.warn(`Failed to set element attribute ${name} to value ${value}: ${e.message}.`)
        }

    }
    _createElement(win: typeof window, tag: string): Node {
        let doc = win.document;
        return doc.createElement(tag);
    }
    _removeNode(node: Node) {
        if (node.parentNode) {
            try {
                node.parentNode.removeChild(node);
            } catch (ex: any) {
            }
        }
    }
    doCreateDoctype(model: CreateDoctypeModel) {

        const { type, cid, parentWid, name, publicId, systemId } = model;

        this.win = window;
        if (parentWid) {
            const frame = this.context.getFrame(parentWid) as HTMLIFrameElement | HTMLFrameElement;

            this.win = (frame as HTMLIFrameElement | HTMLFrameElement).contentWindow! as typeof window;

        }

        this.reg.init(this.win);
        let curDoc = this.win.document;
        let content = ''
        if (name != '') {
            let node = curDoc.implementation.createDocumentType(name, publicId, systemId);
            content = new XMLSerializer().serializeToString(node);
        }
        this.win.document.open();
        this.win.document.write(content);
        this.win.document.close();

        this.eventHandlers.forEach((handler: EventHandler) => {
            handler.install(this.wid, this.win);
        })
    }

    process(type: string, model: any) {
        let methodName: string = `do${type}`;
        try {
            //@ts-ignore
            if (!this[methodName]) {
                log.warn(`No such method: ${methodName}.`);
                return;
            }
            //@ts-ignore
            this[methodName](model);
        } catch (e: any) {
            log.error(`An error occurred in method ${methodName}: ${e.message}.`)
        }
    }
}
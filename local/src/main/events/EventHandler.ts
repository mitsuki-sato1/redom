import { LocalContext } from "main/LocalContext";
import { NodeRegistry } from "main/nodeRegistry";
import { ModelType } from "model/build/Models";

export enum ListenTarget {
    window,
    document
}
export abstract class EventHandler {

    win!: typeof window;
    _target: ListenTarget;
    _type: string;
    _options: any;
    context: LocalContext;
    wid!: string;
    reg!: NodeRegistry;
    constructor(type: string, target: ListenTarget, options: any) {
        this._type = type;
        this._target = target;
        this._options = options;
        this.context = LocalContext.getContext();
    }



    install(wid: string, win: typeof window): void {

        this.win = win;

        this._install(wid, this._type);
    }
    _install(wid: string, type: string) {
        this.reg = (this.win as any)['__reg__']!
        this.wid = wid;
        let target: EventTarget = this.win;
        if (this._target == ListenTarget.document) {
            target = this.win.document
        }

        if ((this.win as any)[type]) {
            delete (this.win as any)[type];
        }
        this.win.addEventListener(type, (event) => {
            this.fireEvent.call(this, event);
        }, this._options);
        (this.win as any)[type] = true;
    }

    abstract fireEvent(event: Event): void;

    sendPreload(modelType: ModelType, options: any) {
        options.wid = this.wid;
        this.context.sendPreload(modelType, options);
    }
}
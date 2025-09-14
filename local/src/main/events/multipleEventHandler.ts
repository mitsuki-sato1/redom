import { EventHandler, ListenTarget } from "./EventHandler"


export abstract class MultiEventHandler extends EventHandler {
    constructor(types: Array<string>, listenTarget: ListenTarget, options: any) {
        super(types.join(','), listenTarget, options);
    }

    install(wid: string, win: typeof window): void {
        this.win = win;
        let types = this._type.split(',');
        types.forEach(type => {
            this._install(wid, type);
        });
    }
}
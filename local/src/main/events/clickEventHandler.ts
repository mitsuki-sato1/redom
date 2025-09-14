import { ModelType } from "model/build/Models";
import { EventHandler, ListenTarget } from "./EventHandler";


export class ClickEventHandler extends EventHandler {

    constructor() {
        super('click', ListenTarget.document, { passive: false });
    }
    fireEvent(event: MouseEvent): void {
        event.preventDefault();
        let { type, clientX, clientY, button, buttons } = event;

        let target = event.target;
        let cid = this.reg.getCid(target as Node);
        this.sendPreload(ModelType.MouseEvent, {
            eventType: type,
            cid,
            clientX,
            clientY,
            button,
            buttons,
        });
    }
}
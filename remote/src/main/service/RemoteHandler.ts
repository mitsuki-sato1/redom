import { ConfigModel } from "model/build/ConfigModel";
import { BootModel } from "model/build/Models";
import WindowContext from "./WindowContext";

export class RemoteHandler {
    windowId: string;
    constructor(windowId: string) {
        this.windowId = windowId;
    }

    doBoot(model: BootModel) {

        const config = new ConfigModel();
        Object.assign(config, model);

        config.windowId = this.windowId;
        const context = WindowContext.getContext();

        config.refresh ? context.refresh(config) : context.openWindow(config);
    }

}
import { config } from "./common/Config";
import { Utils } from "./common/Utils";

import { ConfigModel } from "model/build/ConfigModel";
import { BootModel, LocalModel, Models, ModelType, RemoteModel } from "model/build/Models";
import { LocalContext } from "./LocalContext";
import { NodeBuilder } from "./NodeBuilder";
export class Client {

    windowId: string = "";
    clientImpl!: WebSocket;

    isRefresh() {
        const name = window.name;
        if (name) {
            (window as any)['__name__'] = name;
            return true;
        }
        return false;
    }
    newWindowId() {
        if (window.name) {
            return window.name;
        }
        else {
            let newWindowString = localStorage.getItem('__new_window__');
            if (newWindowString) {
                localStorage.removeItem('__new_window__');
                let windowInfo = JSON.parse(newWindowString);

                if (windowInfo.windowId) {
                    window.name = windowInfo.windowId;
                    return windowInfo.windowId;
                }
            }
            window.name = Utils.uuid();
        }

        return window.name;
    }

    isConnect() {
        return this.clientImpl != null && this.clientImpl.readyState != this.clientImpl.CLOSED;
    }

    createConnect(model: ConfigModel) {
        const windowId = this.newWindowId();

        let url = `ws:${config.navBaseUrl.substring(5)}/ws/${windowId}`;

        this.clientImpl = new WebSocket(url);
        this.clientImpl.onopen = (event: Event) => {
            this.handleOpen(model);
        }

        this.clientImpl.onmessage = (event: MessageEvent) => {
            this.handleMessage(event.data);
        }

        this.clientImpl.onerror = (event: Event) => {
            this.handleError(event)
        }

        this.clientImpl.onclose = (event: CloseEvent) => {
            this.handleClose(event)
        }

    }

    send(model: RemoteModel) {
        const data = Models.encode(model);
        this.clientImpl.send(data);
    }


    handleError(event: Event) {

    }

    handleClose(e: CloseEvent) {
        if (confirm("Disconnected from the remote server. Would you like to reconnect?")) {
            location.reload();
        }
    }


    handleMessage(data: string) {
        const localModdel = Models.decode(ModelType.Local, data) as LocalModel;
        const stringType = ModelType[localModdel.dataType];

        let specificModel = Models.decode(localModdel.dataType, localModdel.data);
        const context = LocalContext.getContext();
        if (localModdel.wid) {
            if (!context.builders[localModdel.wid]) {
                let windowBuilder = new NodeBuilder(localModdel.wid);
                context.builders[localModdel.wid] = windowBuilder;
                windowBuilder.init();
            }
            context.builders[localModdel.wid].process(stringType, specificModel);
        } else {
            context.miscBuilder!.process(stringType, specificModel);
        }
    }
    handleOpen(data: ConfigModel) {
        LocalContext.getContext().sendMain(ModelType.Boot, {
            url: data.url,
            baseUrl: data.baseUrl,
            navBaseUrl: data.navBaseUrl,
            windowWidth: data.windowWidth,
            windowHeight: data.windowHeight,
            screenWidth: data.screenWidth,
            screenHeight: data.screenHeight,
            refresh: data.refresh,
            ua: data.ua
        });
    }

}
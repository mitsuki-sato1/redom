import { Models, ModelType, ModelUtils, RemoteModel, RemoteType } from "model/build/Models";
import { Client } from "./client";
import { NodeBuilder } from "./NodeBuilder";
import { MiscBuilder } from "./MiscBuilder";
import { ConfigModel } from "model/build/ConfigModel";
import { config } from "./common/Config";

export class LocalContext {

    private static _context: LocalContext;

    client!: Client;

    builders: Record<string, NodeBuilder> = {};

    miscBuilder!: MiscBuilder;

    frames: Record<string, HTMLIFrameElement | HTMLFrameElement> = {};

    private constructor() {

    }
    static getContext(): LocalContext {
        if (!LocalContext._context) {
            LocalContext._context = new LocalContext();
        }
        return LocalContext._context;
    }

    init() {
        this.client = new Client();
        if (!this.miscBuilder) {
            this.miscBuilder = new MiscBuilder();
        }
    }

    sendMain(dataType: ModelType, options: any): void {
        this._sendModel(dataType, RemoteType.Main, options);
    }

    sendPreload(dataType: ModelType, options: any): void {
        this._sendModel(dataType, RemoteType.Preload, options);
    }

    private _sendModel(dataType: ModelType, remoteType: RemoteType, options: any) {
        options.type = dataType;
        const specficModel = Models.create(dataType, options);
        const stringModel = Models.encode(specficModel);
        const remoteModel = Models.create(ModelType.Remote, {
            dataType,
            remoteType,
            wid: options.wid,
            data: stringModel,
        }) as RemoteModel;

        this.client!.send(remoteModel);
    }

    async browse(site: string) {
        const { innerWidth: windowWidth, innerHeight: windowHeight } = window;
        const isRefresh = this.client.isRefresh();
        const url = new URL(site).toString();
        const model = new ConfigModel();
        model.windowId = this.client.newWindowId();
        model.refresh = isRefresh;
        model.windowWidth = windowWidth;
        model.windowHeight = windowHeight;
        model.url = url;
        model.baseUrl = new URL(url).origin;
        model.navBaseUrl = config.navBaseUrl;
        model.ua = navigator.userAgent;
        await this.client.createConnect(model);
    }
    putFrame(sid: string, frame: HTMLIFrameElement | HTMLFrameElement) {
        this.frames["_iframe_" + sid] = frame;
        (frame as any)['__sid__'] = sid;
    }

    getFrame(sid: string): HTMLIFrameElement | HTMLFrameElement | undefined {
        return this.frames["_iframe_" + sid];
    }
}
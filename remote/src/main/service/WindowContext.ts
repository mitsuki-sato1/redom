import { ConfigModel } from "model/build/ConfigModel";
import { RemoteContext } from "../RemoteContext";
import { getLogger } from "../../preload/common/Logger";
import { WinInit } from "./WinInit";
import { BrowserWindow } from "electron";
import path from "path";
import { Utils } from "../utils/Utils";
import { Models, ModelType, ModelUtils } from "model/build/Models";

const log = getLogger("WindowContext");
export default class WindowContext {
    private static _context: WindowContext;
    private constructor() {

    }
    static getContext(): WindowContext {
        if (!WindowContext._context) {
            WindowContext._context = new WindowContext();
        }
        return WindowContext._context;
    }
    async refresh(configModel: ConfigModel) {
        const curWinInit = RemoteContext.getContext().wins[configModel.windowId];
        if (curWinInit && curWinInit.window) {
            Object.assign(curWinInit, configModel);
            RemoteContext.getContext().wins[configModel.windowId] = curWinInit;
            log.info(`Refresh window ${configModel.windowId}`);
            const window = curWinInit.window;
            let url = configModel.url;
            let refresh = true;
            if (window?.webContents.getURL() != url) {
                refresh = false;
            }
            if (refresh) {
                await window.webContents.debugger.sendCommand('Page.reload', { ignoreCache: true });
                return;
            }
        }
        this.openWindow(configModel);
    }

    async openWindow(configModel: ConfigModel) {
        const context = RemoteContext.getContext();
        let winInit = context.wins[configModel.windowId];

        if (winInit) {
            Object.assign(winInit, configModel);
            context.wins[configModel.windowId] = winInit;
            this.resize(winInit);
            if (winInit.newEvent) {
                winInit.newEvent = false;
            }
        } else {
            winInit = new WinInit();
            Object.assign(winInit, configModel);

            const window = new BrowserWindow(this.options(winInit));

            context.wins[configModel.windowId] = winInit;

            winInit.window = window;

            this.openDebug(winInit);
            await this.resize(winInit);
            this.initListeners(winInit);
        }

        winInit.window!.loadURL(configModel.url);
        log.info(`Remote window ${configModel.windowId} loaded URL: ${configModel.url}.`);
    }


    initListeners(winInit: WinInit) {
        const window = winInit.window!;
        const context = RemoteContext.getContext();
        window.webContents.on('unresponsive', () => {
            log.info(`Remote window ${winInit.windowId} is unresponsive`);
            setTimeout(() => {
                window.webContents.reload();
            });
        });
        window.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
            log.warn(`Remote window ${winInit.windowId} failed to load URL: ${winInit.url}. Reason: ${errorCode}, ${errorDescription}.`);
        });
        window.webContents.on('did-create-window', async (win: Electron.BrowserWindow, details: Electron.DidCreateWindowDetails) => {
            let url = details.url;
            let newWin = win;
            const createWinId = Utils.uuid();
            const createWinInit = new WinInit();
            Object.assign(createWinInit, winInit);
            createWinInit.window = newWin;
            createWinInit.windowId = createWinId;
            createWinInit.newEvent = true;
            context.wins[createWinId] = createWinInit;
            this.openDebug(createWinInit);
            this.initListeners(createWinInit);

            const local = ModelUtils.createLocalModel(ModelType.CreateWindow, "", {
                windowId: createWinId,
                url: Utils.newAddrUrl(url, winInit),
            });

            context.sendModelToClient(winInit, Models.encode(local));

        });
        window.on('closed', () => {
            log.info(`Remote window ${winInit.windowId} closed`);

            if (context.wins[winInit.windowId]) {
                //@ts-ignore
                delete context.wins[winInit.windowId].window;
            }
            context.removeFromWinId(winInit.windowId);
        });
        window.webContents.setWindowOpenHandler(({ url }: Electron.HandlerDetails) => {
            log.info(`New window event triggered, URL: ${url}.`);
            let options = this.options(winInit);
            return {
                action: 'allow',
                outlivesOpener: true,
                overrideBrowserWindowOptions: {
                    webPreferences: options.webPreferences
                }
            }
        });

    }
    options(winInit: WinInit) {
        let configModel = new ConfigModel();
        for (let key of Object.keys(configModel)) {
            configModel[key] = winInit[key];
        }
        let ret = {
            width: winInit.windowWidth,
            height: winInit.windowHeight,
            webPreferences: {
                additionalArguments: [`--config=${JSON.stringify(configModel)}`],
                preload: path.join(__dirname, '../preload/index.js'),
                nodeIntegration: true,
                contextIsolation: true,
                allowRunningInsecureContent: true,
                sandbox: false,
                webgl: true,
                webSecurity: false,
            }
        }
        return ret;
    }
    resize(winInit: WinInit) {
        const window = winInit.window;
        window.setPosition(0, 0);
        window.setSize(winInit.windowWidth, winInit.windowHeight);
    }

    openDebug(winInit: WinInit) {
        const window = winInit.window!;
        const windebug = window.webContents.debugger;
        if (windebug.isAttached()) {
            return;
        }
        try {
            windebug.attach('1.3');
        } catch (error) { }

        windebug.sendCommand('Debugger.setSkipAllPauses', { skip: true });
        windebug.sendCommand('Runtime.enable');
    }

}
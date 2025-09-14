import { BrowserWindow } from "electron";
import { RemoteHandler } from "./service/RemoteHandler";
import { WinInit } from "./service/WinInit";
import { getLogger } from "./common/Logger";

const log = getLogger("RemoteContext");
export class RemoteContext {
    static _context: RemoteContext;
    locals: Record<string, any> = {};
    wins: Record<string, WinInit> = {};
    handlers: Record<string, RemoteHandler> = {};
    pendingMessages: Record<string, Array<string>> = {};
    private constructor() { }

    static getContext(): RemoteContext {
        if (!RemoteContext._context) {
            RemoteContext._context = new RemoteContext();
        }
        return RemoteContext._context;
    }
    init() {

    }

    getWinInitByWindow(window: BrowserWindow): WinInit | undefined {
        const winId = Object.keys(this.wins).find(key => this.wins[key].window == window);
        if (!winId) {
            return undefined;
        }
        return this.wins[winId];
    }

    removeFromWinId(winId: string) {
        try {
            let winInit = this.wins[winId];
            if (winInit) {
                if (winInit.window && !winInit.window.isDestroyed()) {
                    try {
                        winInit.window.close();
                    } catch (err: any) {

                    }
                }
            }
            delete this.wins[winId];

            if (this.locals[winId]) {
                const { socket } = this.locals[winId];
                if (socket) {
                    socket.close();
                }
            }
            if (this.locals[winId]) {
                delete this.locals[winId];
            }
        } catch (err: any) {

        }
    }


    sendModelToClient(winInit: WinInit, data: string) {
        const local = this.locals[winInit.windowId];
        if (local && local.socket) {
            local.socket.write(data);
        } else {
            let arr = this.pendingMessages[winInit.windowId];
            if (!arr) {
                this.pendingMessages[winInit.windowId] = arr = new Array<string>();
            }
            arr.push(data);
        }
    }
}
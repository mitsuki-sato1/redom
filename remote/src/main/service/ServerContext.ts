
import { config } from '../common/Config';
import { getLogger } from '../common/Logger';
import { createServer, IncomingMessage, OutgoingHttpHeaders, Server, ServerResponse } from 'http';
import { WebSocket } from 'faye-websocket';
import stream from 'stream';
import { RemoteContext } from '../RemoteContext';
import { Models, ModelType, ModelUtils, RemoteModel, RemoteType } from "model/build/Models";
import { RemoteHandler } from './RemoteHandler';
import { Utils } from '../utils/Utils';
import { net } from 'electron';
import { CssUtils } from '../utils/CssUtils';
import { WinInit } from './WinInit';
const log = getLogger('ServerContext');
export class ServerContext {
    serverImpl!: Server;
    constructor() { }

    boot() {
        this.serverImpl = createServer();

        this.serverImpl.on('error', (err: any) => {
            log.error(`Error starting HTTP service! Cause: ${err.message}`)
        });
        this.serverImpl.on('request', (req: IncomingMessage, res: ServerResponse) => {
            let url = req.url || '';
            let ret;
            if ((ret = /^\/re\/([^\/]+)\/([^\/]+)/.exec(url))) {
                ret.splice(0, 1);
                this.requestResources(req, res, ret[0], ret[1]);
            }
        });

        this.serverImpl.on('upgrade', (req: IncomingMessage, socket: stream.Duplex, head: any) => {
            //@ts-ignore
            if (WebSocket.isWebSocket(req)) {
                log.info(`Handle the HTTP request ${req.url} as a WebSocket connection`);
                const ret = new RegExp('/ws/(\\S+)').exec(req.url!)
                if (ret) {
                    const winId = ret[1];
                    const ws = new WebSocket(req, socket, head);
                    ws.on('open', () => {
                        this.handleLocalConnected(winId, ws, true);
                    });
                    ws.on('message', (event: any) => {
                        this.handleLocalMessage(winId, event.data, ws);
                    });
                    ws.on('close', () => {
                        this.handleLocalDisconnected(winId, ws);
                    });
                    ws.on('error', (err: any) => {
                        log.error(`WebSocket connection for local ${winId} encountered an error: ${err.message}.`);
                    });

                }
            }
        });

        this.serverImpl.listen(config.port);
    }

    handleLocalConnected(winId: string, socket: any, ws: boolean) {
        log.info(`Local ${winId} connection established.`);
        const context = RemoteContext.getContext();
        const arr = context.pendingMessages[winId];
        if (arr && arr.length > 0) {
            const copy = arr.splice(0, arr.length);
            copy.forEach((data) => {
                socket.write(data);
            });
        }
        context.locals[winId] = { socket: socket, ws: ws };
    }

    handleLocalDisconnected(winId: string, socket: any) {
        log.info(`Local ${winId} connection closed.`);

        const clients = RemoteContext.getContext().locals;
        if (clients[winId]) {
            delete clients[winId].socket;
        }
    }

    handleLocalMessage(winId: string, data: string, socket: any) {
        const remoteModel = Models.decode(ModelType.Remote, data);
        const context = RemoteContext.getContext();
        if (remoteModel.remoteType === RemoteType.Preload) {
            let winInit = context.wins[winId];
            if (winInit.port) {
                winInit.port.postMessage(data);
            }
            return;
        }
        this.handleLocaleToMainMessage(winId, remoteModel);

    }

    handleLocaleToMainMessage(winId: string, remote: RemoteModel) {
        const { methodName, model } = ModelUtils.processModel(remote);
        const context = RemoteContext.getContext();
        let handler = context.handlers[winId];
        if (!handler) {
            context.handlers[winId] = handler = new RemoteHandler(winId);
        }
        if (handler[methodName]) {
            handler[methodName](model);
        }
    }

    requestResources(req: IncomingMessage, res: ServerResponse, windowId: string, url: string) {

        const context = RemoteContext.getContext();
        const winInit = context.wins[windowId];

        if (!winInit) {
            res.writeHead(404);
            res.end('Not Found');
            return;
        }

        url = Utils.decodeUrl(url);
        try {
            let request = net.request({
                url,
                referrerPolicy: 'unsafe-url',
                session: winInit.window.webContents.session,
                useSessionCookies: true
            });
            request.on('error', (e) => {
                res.writeHead(500, e.message);
                res.end(e.message);
            });
            request.on('response', (electronResponse) => {
                this.handleResourceResponse(winInit, req, res, url, electronResponse);
            });

            request.end();
        } catch (e: any) {
            res.writeHead(500, e.message);
            res.end(e.message);
        }


    }
    async handleResourceResponse(winInit: WinInit, originReq: IncomingMessage, originRes: ServerResponse, url: string, response: Electron.IncomingMessage) {
        let tempHeaders: OutgoingHttpHeaders = {};
        Object.keys(response.headers).forEach(key => {
            let value = response.headers[key]?.toString() || '';
            if (!/^[\x00-\x7F]*$/.test(value)) {
                value = encodeURIComponent(value);
            }
            tempHeaders[key] = value;
        });
        let contentType = tempHeaders['content-type'];
        if (!contentType) {
            if (url.toLowerCase().endsWith('.css')) {
                contentType = "text/css";
            }
        }
        contentType = new String(contentType).toLowerCase();
        delete tempHeaders['content-length'];
        delete tempHeaders['content-encoding'];
        delete tempHeaders['content-md5'];

        if (contentType.includes('text/css')) {
            tempHeaders['content-type'] = "text/css";
            originRes.writeHead(response.statusCode, tempHeaders);
            let content = await Utils.getContent(contentType, response);
            content = CssUtils.processText(false, winInit.baseUrl, winInit, content as string);

            originRes.end(content);
        } else {
            originRes.writeHead(response.statusCode, tempHeaders);
            response.on('data', (chunk) => {
                originRes.write(chunk);
            });
            response.on('end', () => {
                originRes.end();
            });

        }


    }
}
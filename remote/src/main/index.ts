import { app, BrowserWindow, ipcMain } from 'electron';
import { getLogger } from '../preload/common/Logger'
import { ServerContext } from './service/ServerContext';
import { RemoteContext } from './RemoteContext';

const log = getLogger("index");

class Application {

  server: ServerContext | undefined;
  constructor() {

  }
  init() {
    this.initBase();
    this.initBoot();
    this.initServer();
    this.initApp();
  }

  initBase() {
    process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = '1';
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    app.on('window-all-closed', function () {
      log.info('Ignore all window close events.');
    });
    process.on('exit', (code) => {
      log.info('The application has terminated with exit code ', code);
    });
  }

  initBoot() {

    app.commandLine.appendSwitch('ignore-certificate-errors')

    //クロスドメインおよび同一オリジンポリシーの問題を回避する
    app.commandLine.appendSwitch('disable-site-isolation-trials');
    app.commandLine.appendSwitch('disable-web-security');
    app.commandLine.appendSwitch('disable-features', 'IsolateOrigins,site-per-process');
  }

  initApp() {
    app.whenReady().then(() => {
      this.initIPC();
    });
  }

  initIPC() {
    const context = RemoteContext.getContext();
    //preload 側で受け取ったデータをクライアントへ中継する
    ipcMain.on('init-port', (event: any) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (!win) {
        return;
      }
      const winInit = context.getWinInitByWindow(win)!;
      let port = event.ports[0]!;
      winInit.port = port;

      port.on('message', (event: MessageEvent) => {
        context.sendModelToClient(winInit, event.data);
      });
      port.start();
    });

  }

  initServer() {
    this.server = new ServerContext();
    this.server.boot();
  }
}

new Application().init();





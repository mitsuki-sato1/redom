
import { BrowserWindow } from "electron";
import { ConfigModel } from "model/build/ConfigModel";
export class WinInit extends ConfigModel {

    port!: MessagePort;

    window!: BrowserWindow;
    newEvent: boolean = false;
}
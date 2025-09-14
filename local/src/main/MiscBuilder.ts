import { CreateWindowModel } from "model/build/Models";
import { getLogger } from "./common/Logger";

const log = getLogger("MiscBuilder");
export class MiscBuilder {


    doCreateWindow(model: CreateWindowModel) {
        if (confirm(`Confirm opening a new window for ${model.url}?`)) {
            const obj = { windowId: model.windowId, date: new Date().getTime() };
            localStorage.setItem('__new_window__', JSON.stringify(obj));

            window.open(model.url, '_blank');
        }
    }

    process(type: string, model: any) {
        let methodName: string = `do${type}`;
        try {
            //@ts-ignore
            if (!this[methodName]) {
                log.warn(`No such method: ${methodName}.`);
                return;
            }
            //@ts-ignore
            this[methodName](model);
        } catch (e: any) {
            log.error(`An error occurred in method ${methodName}: ${e.message}.`)
        }
    }

}
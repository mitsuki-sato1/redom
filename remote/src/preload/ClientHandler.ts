import { LocalModel, ModelType, MouseEventModel } from "model/build/Models";
import { PreloadContext } from "./PreloadContext";
import { getLogger } from "./common/Logger";

const log=getLogger("ClientHandler")
export class ClientHandler {
    constructor(){

    }
    _getNodeReg(win:typeof window){
         const context=PreloadContext.getContext();
        return context.getNodeReg(win);
    }
    doMouseEvent(win:typeof window,model:MouseEventModel){
        const {eventType,cid,clientX,clientY,button,buttons}=model;
        
        const reg=this._getNodeReg(win);
        
        let node=reg.get(cid) as Node;
        node.dispatchEvent(new win.MouseEvent(eventType,{
            clientX,
            clientY,
            button,
            buttons,
            view:win,
            bubbles:true,
            cancelable:true,
            composed:true,
        }))
    }
}
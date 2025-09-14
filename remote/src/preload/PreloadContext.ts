import { LocalModel, Models } from "model/build/Models";
import { ClientHandler } from "./ClientHandler";
import { NodeRegistry } from "./nodeRegistry";
import { Utils } from "./utils/Utils";
import { ConfigModel } from "model/build/ConfigModel";
import { getLogger } from "./common/Logger";

const log=getLogger("PreloadContext");
export class PreloadContext {

    static _context:PreloadContext;


    port!:MessagePort;
    winMap:Record<string,typeof window>= {};

    clientHandler=new ClientHandler();
    config:ConfigModel|undefined;

    private constructor(){}

    static getContext():PreloadContext{

        if(!this._context){
            this._context=new PreloadContext();
        }
        return this._context;
    }
    init(){
        process.argv.slice(2).forEach(arg=>{
            const [key,value]=arg.split('=');
            if(key.includes('config')){
                const json=JSON.parse(value);
                this.config=new ConfigModel();
                for(let key of Object.keys(this.config)){
                    this.config[key]=json[key];
                }
                log.info(this.config);
            }
        });
    }

    getConfig():ConfigModel{
        return this.config!;
    }

    initWindow(win:typeof window){
        const nodeReg=(win as any).__node_registry=new NodeRegistry();  
        let wid=Utils.generateWid();
        if(win.top!==win){
            (win.frameElement as any)['__sid__']=wid;
        }
        nodeReg.init(win,wid);
        this.winMap[wid]=win;
    }
    getNodeReg(win:typeof window){
        return (win as any).__node_registry as NodeRegistry;
    }
    processClientMessage(win:typeof window,{methodName,model}:any){
        this.clientHandler[methodName](win,model);
    }

    sendModel(model:LocalModel){
        this.port.postMessage(Models.encode(model));
    }
}
import { ipcRenderer } from 'electron'
import { PreloadContext } from './PreloadContext';
import { Models, ModelType, ModelUtils, RemoteModel } from 'model/build/Models';
import { NodeHandler } from './NodeHandler';
import { getLogger } from './common/Logger';

const context=PreloadContext.getContext();
context.init();
const log=getLogger("Index");
class Index{

  constructor(){

  }
  async setupListeners(){
      const {port1,port2}=new MessageChannel();
      if(! context.port){
          context.port=port1;
      }
      
      port1.onmessage=(event:MessageEvent)=>{
          const data=event.data;
          const remote=Models.decode(ModelType.Remote,data) as RemoteModel;
          const win=context.winMap[remote.wid];
          if(!win){
              return;
          }
          context.processClientMessage(win,ModelUtils.processModel(remote));
      }
      ipcRenderer.postMessage('init-port',null,[port2]);
  }
  async init(){
    this.setupListeners();

    await context.initWindow(window);

    new NodeHandler().init(window);

  }
}
new Index().init();
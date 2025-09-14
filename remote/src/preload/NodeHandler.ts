import { NodeRegistry } from "./nodeRegistry";
import { PreloadContext } from "./PreloadContext";
import { ModelService } from "./service/ModelService";
import { Utils } from "./utils/Utils";

export class NodeHandler {

    win!:typeof window;
    wid!:string;
    modelService!:ModelService;

    constructor(){

    }

    init(win:typeof window){
        this.win=win;
        const nodeReg=this._getNodeReg();
        this.modelService=new ModelService(nodeReg,win);
        this.initDoc();
    }

    _getNodeReg():NodeRegistry{
        return PreloadContext.getContext().getNodeReg(this.win);
    }

    initDoc(){
        const nodeReg=this._getNodeReg();

        this.wid=nodeReg.getWid();
        this.trackDocs();
        this.initMutations();
    }

    initMutations(){
        const mutationObserver=new MutationObserver((mutations:any)=>{

             this.trackChanges(mutations);

        });
        mutationObserver.observe(this.win.document,{
                subtree:true,
                childList:true,
                attributes:true,
                attributeOldValue:true,
                characterData:true,
                characterDataOldValue:true});
    }

    trackChanges(mutations:MutationRecord[]){
        mutations.forEach((mutation:MutationRecord)=>{
            if(mutation.type==='childList'){
                for(let i=0;i<(mutation.removedNodes?.length||0);i++){
                    const node=mutation.removedNodes[i];
                    this.trackRemoveNode(node);
                }
                for(let i=0;i<(mutation.addedNodes?.length||0);i++){
                    const node=mutation.addedNodes[i];
                    this.trackAddNode(node);

                }
            }
            else if(mutation.type==='characterData'){
                let target=mutation.target;
                if(!target.isConnected){
                    return;
                }

            }
            else if(mutation.type==='attributes'){
                let target=mutation.target;
                if(!target.isConnected){
                    return;
                }
                let name=mutation.attributeName;
                this.modelService.changeAttr(target as Element,name!);
            }
        });
    }
    trackRemoveNode(node:Node){
        
    }
    trackAddNode(newNode:Node){
        const reg=this._getNodeReg();
        const stack: Node[] = [newNode];
        const ensureCidReady = (node: Node): boolean => {
            const parent = node.parentNode;
            if (parent && !([Node.DOCUMENT_FRAGMENT_NODE,Node.DOCUMENT_NODE] as number[]).includes(parent.nodeType) && !reg.getCid(parent)) {
                stack.push(node, parent);
                return false;
            }
            const prev = node.previousSibling;
            if (prev && !reg.getCid(prev)) {
                stack.push(node, prev);
                return false;
            }
            return true;
        };
        while(stack.length>0){
            const node=stack.pop();
            if(!node || !node.isConnected){
                continue;
            }

            if (!ensureCidReady(node)) {
                continue;
            }
            let cid=reg.getCid(node);
            if (!cid) {
                cid=reg.next();
                reg.put(cid,node);
               
                this.modelService.addNode(cid,node);
                this._customHandleAddNode(cid,node);
            }
            for(let i=node.childNodes.length-1;i>=0;i--){
                stack.push(node.childNodes[i]);
            }
        }

    }

    trackDocs(){
        let doc=this.win.document;

        if(doc.childNodes.length==0){
            return;
        }

        const reg=this._getNodeReg();
        const stack: Node[] = [];
        const pushChildren = (parent: ParentNode) => {
            const children = parent.childNodes;
            for (let i = children.length - 1; i >= 0; i--) {
                stack.push(children[i]);
            }
        };
        pushChildren(doc);

        while (stack.length > 0) {
            let node = stack.pop();
            if (!node) continue;
            let cid = reg.getCid(node);
            if(!cid){
                cid = reg.next();
                reg.put(cid,node);
                this.modelService.addNode(cid,node);
                 this._customHandleAddNode(cid,node);
            }
           
            
            if(node.childNodes){
                for (let i = node.childNodes.length - 1; i >= 0; i--) {
                    stack.push(node.childNodes[i]);
                }
            }
            
        }

    }

    _customHandleAddNode(cid:string,node:Node) {
        if (node?.nodeType === Node.ELEMENT_NODE) {
            const ele=node as Element;
            const tag = Utils.toTag(node);
            if(tag==='iframe' || tag==='frame'){
                this._handleFrameNode(tag,  cid, ele as HTMLFrameElement | HTMLIFrameElement);
            }
            else if(tag==='canvas'){
                this._handleCanvasNode(tag, cid, ele as HTMLCanvasElement);
            }
            else if(tag === 'style'){
                this._handleStyleNode(tag,  cid, ele as HTMLStyleElement);
            }
        }
    }

    _handleFrameNode(tag:string,cid:string,node:HTMLFrameElement|HTMLIFrameElement){

    }
    async _handleCanvasNode(tag:string,cid:string,node:HTMLCanvasElement){

    }
    _handleStyleNode(tag:string,cid:string,node:HTMLStyleElement){

    }

}
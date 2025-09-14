import { LocalModel, ModelType, ModelUtils } from "model/build/Models";
import { NodeRegistry } from "../nodeRegistry";
import { Utils } from "../utils/Utils";
import { PreloadContext } from "../PreloadContext";
import { CssUtils } from "../utils/CssUtils";

export class ModelService {

    reg:NodeRegistry;
    win:typeof window;

    constructor(reg:NodeRegistry,win:typeof window){
        this.reg=reg;
        this.win=win;
    }

    addNode(cid:string,node:Node){
        
        let tag=Utils.toTag(node);
        const doc=this.win.document;
        if(!doc['__doctype__'] && this._handleAddDoctype(cid,node)){
            return;
        }
        

        if(this._handleAddText(cid,node,tag)){
            return;
        }


        let attributes:{name:string,value:string}[] =[];
        let properties:{name:string,value:string}[] =[];
        if(node.nodeType==Node.ELEMENT_NODE){
            let element=node as Element;
            for(let i=0;i<element.attributes.length;i++){
                let attr=element.attributes[i];
                let attrName=attr.name;
                let attrValue=attr.value;
                if(this._isHideAttr(node,tag,attrName)){
                    continue;
                }
                this._handleAttr(element,tag,attrName,attrValue,attributes);

            }
            this._handleProp(element,tag,properties);
        }
        let hasChildren=!!(node.childNodes?.length||0);
        let previousSibling=node.previousSibling;
        let parentId="";
        if(node.parentNode){
            parentId=this.reg.getCid(node.parentNode);
        }
        const options = {
            cid,
            tag,
            attributes,
            properties,
            parentId,
            previousId: previousSibling?this.reg.getCid(previousSibling):null,
            hasChildren
        }
        if(tag==='iframe'||tag==='frame'){
            this.createAndSendModel(ModelType.CreateFrame,options);
            return;
        }
        this.createAndSendModel(ModelType.CreateElement,options);
    }
    changeAttr(node:Element,name:string){
        let tag=Utils.toTag(node);
        let attributes:{name:string,value:string}[] =[];
        
    }
    _handleProp(node:Element,tag:string,properties:{name:string,value:string}[]):void{
        const pushProp = (name: string, value: string | boolean) => {
            properties.push({ name, value: String(value) });
        };
        switch(tag){
            case 'select':
            case 'textarea':{
                const value=(node as any).value;
                if(value){
                     pushProp('value',value);
                }
                break;
            }
          
            case 'input': {
                const el=node as HTMLInputElement;
                const type= el.type;
                if(type ==='checkbox' || type==='radio'){
                     pushProp('checked',el.checked)
                }
                if(el.value){
                     pushProp('value',el.value);
                }
                break;
            }
        }

    }
    _handleAttr(element:Element,tag:string,name:string,value:string,attributes:{name:string,value:string}[]){
        const context=PreloadContext.getContext();
        if(name=='href'){
            if(!value){
                attributes.push({name,value});
                return;
            }
            if(['javascript:','#','url'].some(e=>value.startsWith(e))){
                return;
            }
            let url=Utils.urlResolve(this.win.document.baseURI,value);
            if(tag==='link'){
                url=Utils.newUrl(url,context.getConfig());
            }else if(tag==='a'||tag==='area'){
                url=Utils.newAddrUrl(url,context.getConfig());
            }
            attributes.push({name,value:url});
            return;
        }
        else if(['background','src'].includes(name) && value){
            if(!['data:','#','url','mailto:'].some(e=>value.startsWith(e))){
                let url=Utils.urlResolve(this.win.document.baseURI,value);
                url=Utils.newUrl(url,context.getConfig());
                attributes.push({name,value:url});
                return;
            }
        }
        else if(name==='style'){
            let text=CssUtils.processText(true,this.win.document.baseURI,context.getConfig(),value||'');
            attributes.push({name,value:text});
            return;
        }
        attributes.push({name,value});
    }

    _isHideAttr(node:Node,tag:string,attrName:string):boolean{
        if(tag=='iframe' && attrName=='src'){
            return true;
        }
        if(tag=='script'){
            return true;
        }
        if(['action','method','srcdoc','__wid__','__cid__'].includes(attrName)){
            return true;
        }
        return false;
    }

    
    _handleAddText(cid:string,node:Node,tag:string):boolean{
        if(![Node.TEXT_NODE,Node.CDATA_SECTION_NODE,Node.COMMENT_NODE].some(t=>t===node.nodeType )){
            return false;
        }
        const context=PreloadContext.getContext();
        let text = node.textContent ?? '';
        let parentId = '';
        let previousId = '';
        const parent = node.parentNode;
        if (parent) {
            const parentTag = Utils.toTag(parent);
            if(parentTag=='script'){
                //いかなるテキストも返さない
                return true;
            }
            if(parentTag=='style'){
                text=CssUtils.processText(false,(<Text>node).ownerDocument.baseURI,context.getConfig(),text||'');
            }
            parentId=this.reg.getCid(parent);
        }
        let previous=node.previousSibling;
        if(previous){
            previousId=this.reg.getCid(previous);
        }
        if(node.nodeType==Node.COMMENT_NODE){
            this.createAndSendModel(ModelType.CreateComment,{
                cid,
                text,
                parentId,
                previousId
            });
        }else {
            this.createAndSendModel(ModelType.CreateText,{
                cid,
                text,
                parentId,
                previousId
            });
        }

        return true;
    }

    _handleAddDoctype(cid:string,node:Node):boolean{
        const doc=this.win.document;
        if(doc.doctype && node.nodeType!==Node.DOCUMENT_TYPE_NODE){
            return false;
        }

        doc['__doctype__']=true;

        const doctype=doc.doctype;
        this.createAndSendModel(ModelType.CreateDoctype,{
            cid,
            parentWid:this.win==this.win.top?"":this.reg.getWid(),
            name:doctype?.name||'',
            publicId:doctype?.publicId||'',
            systemId:doctype?.systemId||''
        });

        return true;
        
    }
    createAndSendModel(modelType:ModelType,options:any){
        const model=ModelUtils.createLocalModel(modelType,this.reg.getWid(),options) as LocalModel;
        const context=PreloadContext.getContext();
        context.sendModel(model);
    }

}
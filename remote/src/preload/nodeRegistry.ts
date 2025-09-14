

export class NodeRegistry{
    map:Map<string,any>=new Map();

    wid!:string;

    nextId:number=1;
    win!: typeof window;

    constructor(){}

    init(win:any,wid:string){
        this.wid=wid;
        this.win=win;
    }

    getWid(){
        return this.wid;
    }

    getWindow(){
        return this.win;
    }

    put(cid:string,node:any){
        this.map.set(cid,node);
        node[`__cid__`]=cid;
        if(node.setAttribute){
            let tag=node.tagName.toLowerCase();
            let isSet=false;
            switch(tag){
                case 'frame':
                case 'iframe':
                    isSet=true;
                    break;
            }
            if(isSet){
               node.setAttribute('__wid__',this.wid);
            }
            node.setAttribute("__cid__",cid);
        }
    }

    get(cid:string):any{
        return this.map.get(cid);
    }
    getCid(node:Node):string{
        let ret= (node as any)['__cid__'] as string;
        return ret;
    }

    remove(cid:string){
        const node=this.map.get(cid);
        if(node){
            let cid = node['__cid__'];
            delete node['__cid__'];
            this.map.delete(node);
            return cid;
        }
        return undefined;
    }

    next():string{
        return `${++this.nextId}`;
    }



}
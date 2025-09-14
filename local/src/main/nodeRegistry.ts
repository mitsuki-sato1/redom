export class NodeRegistry {
    map: Record<string, Node> = {};

    wid!: string;

    nextId: number = 1;
    win!: typeof window;

    constructor(wid: string) {
        this.wid = wid;
    }

    init(win: typeof window) {
        this.win = win;
        (this.win as any)['__reg__'] = this;
    }
    static getNodeBag(win: typeof window) {
        return (win as any)['__reg__'];
    }

    put(cid: string, node: any) {
        this.map[cid] = node;
        (node as any)['__cid__'] = cid;
    }

    get(cid: string): Node | undefined {
        return this.map[cid];
    }
    remove(cid: string) {
        const node = this.map[cid];
        if (!node) {
            return;
        }

        delete (node as any)['__cid__'];
        delete this.map[cid];
    }
    getWid() {
        return this.wid;
    }
    getCid(node: Node | typeof window | null) {
        if (!node) {
            return undefined;
        }
        return (node as any)['__cid__'];
    }
    getWindow(): typeof window {
        return this.win!;
    }

}
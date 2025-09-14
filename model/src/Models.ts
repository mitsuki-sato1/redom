

export enum ModelType {
    //remote から local へ転送する
    CreateDoctype,
    CreateText,
    CreateFrame,
    CreateElement,
    CreateComment,

    CreateWindow,
    //local から remote へ転送する
    Boot,
    MouseEvent,
    //ヘッダーデータパケット
    Local,
    Remote,
}
export enum RemoteType {
    Main,
    Preload,
}
export class CreateFrameModel {
    type = ModelType.CreateFrame;
    cid!: string;
    sid!: string;
    tag!: string;
    parentId!: string;
    previousId!: string;
    hasChildren!: boolean;
    attributes!: { name: string, value: string }[];
    properties!: { name: string, value: string }[];
}
export class CreateElementModel {
    type = ModelType.CreateElement;
    cid!: string;
    tag!: string;
    parentId!: string;
    previousId!: string;
    hasChildren!: boolean;
    attributes!: { name: string, value: string }[];
    properties!: { name: string, value: string }[];
}
export class CreateTextModel {
    type = ModelType.CreateText;
    cid!: string;
    text!: string;
    parentId!: string;
    previousId!: string;
}
export class CreateCommentModel {
    type = ModelType.CreateText;
    cid!: string;
    text!: string;
    parentId!: string;
    previousId!: string;
}
export class CreateDoctypeModel {
    type = ModelType.CreateDoctype;
    cid!: string;
    parentWid!: string;
    name!: string;
    publicId!: string;
    systemId!: string;
}

export class CreateWindowModel {
    type = ModelType.CreateWindow;
    windowId!: string;
    url!: string;
}
export class BootModel {
    type = ModelType.Boot;
    url!: string;
    navBaseUrl!: string;
    windowWidth!: number;
    windowHeight!: number;
    screenWidth!: number;
    screenHeight!: number;
    ua!: string;
}

export class MouseEventModel {
    type = ModelType.MouseEvent;
    eventType!: string;
    wid!: string;
    cid!: string;
    clientX!: number;
    clientY!: number;
    button!: number;
    buttons!: number;
}

export class LocalModel {
    type = ModelType.Local;
    dataType!: ModelType;
    wid!: string;
    data!: string;
}

export class RemoteModel {
    type = ModelType.Local;
    dataType!: ModelType;
    remoteType!: RemoteType;
    wid!: string;
    data!: string;
}


export const Models = {
    CreateDoctypeModel,
    CreateFrameModel,
    CreateElementModel,
    CreateTextModel,
    CreateCommentModel,

    CreateWindowModel,

    BootModel,
    MouseEventModel,

    LocalModel,
    RemoteModel,

    create(type: ModelType, options: any): any {
        //@ts-ignore
        const inst = new Models[`${ModelType[type]}Model`]();

        for (let mem of Object.keys(inst)) {
            inst[mem] = options[mem];
        }
        inst.type = type;
        return inst;
    },
    encode(model: any): string {
        return JSON.stringify(model);
    },
    decode(type: ModelType, content: string): any {
        const options = JSON.parse(content);
        return this.create(type, options);
    }
}

export class ModelUtils {
    static createLocalModel(dataType: ModelType, wid: string, options: any) {
        options.type = dataType;
        const data = Models.encode(Models.create(dataType, options));
        const baseModel = Models.create(ModelType.Local, { dataType, wid, data });
        return baseModel;
    }

    static processModel(model: LocalModel | RemoteModel): { methodName: string, model: any } {

        const { type, dataType, data } = model;

        const ret = Models.decode(dataType, data);
        let stringType = ModelType[dataType];

        return { methodName: `do${stringType}`, model: ret };
    }
}

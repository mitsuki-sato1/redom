export declare enum ModelType {
    CreateDoctype = 0,
    CreateText = 1,
    CreateFrame = 2,
    CreateElement = 3,
    CreateComment = 4,
    CreateWindow = 5,
    Boot = 6,
    MouseEvent = 7,
    Local = 8,
    Remote = 9
}
export declare enum RemoteType {
    Main = 0,
    Preload = 1
}
export declare class CreateFrameModel {
    type: ModelType;
    cid: string;
    sid: string;
    tag: string;
    parentId: string;
    previousId: string;
    hasChildren: boolean;
    attributes: {
        name: string;
        value: string;
    }[];
    properties: {
        name: string;
        value: string;
    }[];
}
export declare class CreateElementModel {
    type: ModelType;
    cid: string;
    tag: string;
    parentId: string;
    previousId: string;
    hasChildren: boolean;
    attributes: {
        name: string;
        value: string;
    }[];
    properties: {
        name: string;
        value: string;
    }[];
}
export declare class CreateTextModel {
    type: ModelType;
    cid: string;
    text: string;
    parentId: string;
    previousId: string;
}
export declare class CreateCommentModel {
    type: ModelType;
    cid: string;
    text: string;
    parentId: string;
    previousId: string;
}
export declare class CreateDoctypeModel {
    type: ModelType;
    cid: string;
    parentWid: string;
    name: string;
    publicId: string;
    systemId: string;
}
export declare class CreateWindowModel {
    type: ModelType;
    windowId: string;
    url: string;
}
export declare class BootModel {
    type: ModelType;
    url: string;
    navBaseUrl: string;
    windowWidth: number;
    windowHeight: number;
    screenWidth: number;
    screenHeight: number;
    ua: string;
}
export declare class MouseEventModel {
    type: ModelType;
    eventType: string;
    wid: string;
    cid: string;
    clientX: number;
    clientY: number;
    button: number;
    buttons: number;
}
export declare class LocalModel {
    type: ModelType;
    dataType: ModelType;
    wid: string;
    data: string;
}
export declare class RemoteModel {
    type: ModelType;
    dataType: ModelType;
    remoteType: RemoteType;
    wid: string;
    data: string;
}
export declare const Models: {
    CreateDoctypeModel: typeof CreateDoctypeModel;
    CreateFrameModel: typeof CreateFrameModel;
    CreateElementModel: typeof CreateElementModel;
    CreateTextModel: typeof CreateTextModel;
    CreateCommentModel: typeof CreateCommentModel;
    CreateWindowModel: typeof CreateWindowModel;
    BootModel: typeof BootModel;
    MouseEventModel: typeof MouseEventModel;
    LocalModel: typeof LocalModel;
    RemoteModel: typeof RemoteModel;
    create(type: ModelType, options: any): any;
    encode(model: any): string;
    decode(type: ModelType, content: string): any;
};
export declare class ModelUtils {
    static createLocalModel(dataType: ModelType, wid: string, options: any): any;
    static processModel(model: LocalModel | RemoteModel): {
        methodName: string;
        model: any;
    };
}

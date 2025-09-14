export var ModelType;
(function (ModelType) {
    //remote から local へ転送する
    ModelType[ModelType["CreateDoctype"] = 0] = "CreateDoctype";
    ModelType[ModelType["CreateText"] = 1] = "CreateText";
    ModelType[ModelType["CreateFrame"] = 2] = "CreateFrame";
    ModelType[ModelType["CreateElement"] = 3] = "CreateElement";
    ModelType[ModelType["CreateComment"] = 4] = "CreateComment";
    ModelType[ModelType["CreateWindow"] = 5] = "CreateWindow";
    //local から remote へ転送する
    ModelType[ModelType["Boot"] = 6] = "Boot";
    ModelType[ModelType["MouseEvent"] = 7] = "MouseEvent";
    //ヘッダーデータパケット
    ModelType[ModelType["Local"] = 8] = "Local";
    ModelType[ModelType["Remote"] = 9] = "Remote";
})(ModelType || (ModelType = {}));
export var RemoteType;
(function (RemoteType) {
    RemoteType[RemoteType["Main"] = 0] = "Main";
    RemoteType[RemoteType["Preload"] = 1] = "Preload";
})(RemoteType || (RemoteType = {}));
export class CreateFrameModel {
    type = ModelType.CreateFrame;
    cid;
    sid;
    tag;
    parentId;
    previousId;
    hasChildren;
    attributes;
    properties;
}
export class CreateElementModel {
    type = ModelType.CreateElement;
    cid;
    tag;
    parentId;
    previousId;
    hasChildren;
    attributes;
    properties;
}
export class CreateTextModel {
    type = ModelType.CreateText;
    cid;
    text;
    parentId;
    previousId;
}
export class CreateCommentModel {
    type = ModelType.CreateText;
    cid;
    text;
    parentId;
    previousId;
}
export class CreateDoctypeModel {
    type = ModelType.CreateDoctype;
    cid;
    parentWid;
    name;
    publicId;
    systemId;
}
export class CreateWindowModel {
    type = ModelType.CreateWindow;
    windowId;
    url;
}
export class BootModel {
    type = ModelType.Boot;
    url;
    navBaseUrl;
    windowWidth;
    windowHeight;
    screenWidth;
    screenHeight;
    ua;
}
export class MouseEventModel {
    type = ModelType.MouseEvent;
    eventType;
    wid;
    cid;
    clientX;
    clientY;
    button;
    buttons;
}
export class LocalModel {
    type = ModelType.Local;
    dataType;
    wid;
    data;
}
export class RemoteModel {
    type = ModelType.Local;
    dataType;
    remoteType;
    wid;
    data;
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
    create(type, options) {
        //@ts-ignore
        const inst = new Models[`${ModelType[type]}Model`]();
        for (let mem of Object.keys(inst)) {
            inst[mem] = options[mem];
        }
        inst.type = type;
        return inst;
    },
    encode(model) {
        return JSON.stringify(model);
    },
    decode(type, content) {
        const options = JSON.parse(content);
        return this.create(type, options);
    }
};
export class ModelUtils {
    static createLocalModel(dataType, wid, options) {
        options.type = dataType;
        const data = Models.encode(Models.create(dataType, options));
        const baseModel = Models.create(ModelType.Local, { dataType, wid, data });
        return baseModel;
    }
    static processModel(model) {
        const { type, dataType, data } = model;
        const ret = Models.decode(dataType, data);
        let stringType = ModelType[dataType];
        return { methodName: `do${stringType}`, model: ret };
    }
}
//# sourceMappingURL=Models.js.map
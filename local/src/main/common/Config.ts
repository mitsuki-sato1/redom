import log from "loglevel";

export interface ConfigInfo {
    logLevel: log.LogLevelNames;
    navBaseUrl: string;
}


export const config: ConfigInfo = {
    logLevel: 'info',
    navBaseUrl: new URL(document.baseURI).origin,
}
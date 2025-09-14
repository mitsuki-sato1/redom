import log from "loglevel";

export interface ConfigInfo {
    logLevel: log.LogLevelNames;
    port: number;
}


export const config: ConfigInfo = {
    logLevel: 'info',
    port: 8080,
}
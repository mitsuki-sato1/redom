import log from "loglevel";

export interface ConfigInfo {
    logLevel: log.LogLevelNames;

}


export const config: ConfigInfo = {
    logLevel: 'info'
}
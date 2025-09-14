import log from "loglevel";
import { config } from "./Config";

log.setDefaultLevel(config.logLevel);

export function getLogger(name: string) {
   return log.getLogger(name);
}

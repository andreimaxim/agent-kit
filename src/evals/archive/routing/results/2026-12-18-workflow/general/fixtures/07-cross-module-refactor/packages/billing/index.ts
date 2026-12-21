import { createLogger } from "../common/logger";
const log = createLogger("billing");
export function charge() { log.info("charge"); }

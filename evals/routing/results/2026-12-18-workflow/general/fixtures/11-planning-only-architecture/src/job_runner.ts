import { crawl } from "./crawler";
import { parse } from "./parser";
import { writeSnapshot } from "./writer";
export function reindex(id: string) { return writeSnapshot(parse(crawl(id))); }

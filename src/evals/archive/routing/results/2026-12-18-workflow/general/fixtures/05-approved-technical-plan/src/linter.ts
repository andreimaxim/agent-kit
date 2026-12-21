import { isFresh } from "./cache";
export function lintFiles(files: string[]) { return { files, isFresh }; }

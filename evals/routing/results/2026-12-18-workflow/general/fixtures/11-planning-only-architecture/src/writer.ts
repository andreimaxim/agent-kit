import { sharedState } from "./parser";
export function writeSnapshot(parsed: any) { return { ...parsed, ...sharedState }; }

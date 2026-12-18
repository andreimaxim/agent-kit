export interface CacheEntry { mtimeMs: number; issues: string[] }
export function isFresh(entry: CacheEntry, mtimeMs: number) { return entry.mtimeMs === mtimeMs; }

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildClaude } from "../../build/claude.ts";
import { name, type Exclusion } from "../../build/kit.ts";
import { hashPaths } from "./fs.ts";

// One build per run, shared by all trials and retries, never the release directory.
export async function stageKit(exclude?: Exclusion) {
  const root = await mkdtemp(path.join(tmpdir(), "agent-kit-stage-"));
  const dir = path.join(root, name);
  const cleanup = () => rm(root, { recursive: true, force: true });
  try {
    buildClaude(dir, exclude);
    const buildHash = await hashPaths([dir], { rootDir: dir });
    return { dir, buildHash, [Symbol.asyncDispose]: cleanup };
  } catch (error) {
    await cleanup();
    throw error;
  }
}

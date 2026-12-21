import path from "node:path";
import { agentNames, kitRoot, skillNames } from "../../build/kit.ts";
import { EVALS_DIR, exists, hashPaths, readJsonl } from "./fs.ts";

export interface EvalCase {
  id: string;
  category: string;
  prompt: string;
  fixture?: string;
  setupCommand?: string;
  maxBudgetUsd?: number;
  timeoutMs?: number;
  expectActivated: boolean;
  allowEdits?: boolean;
  allowedTools?: string[];
  requiredChangedFiles?: string[];
  allowedChangedFiles?: string[];
  requiredReads?: string[];
  verifyCommand?: string;
  forbidUrls?: boolean;
  expectedPatterns?: string[];
  expected?: string;
}

export interface EvalTarget {
  kind: "skills" | "agents";
  name: string;
  key: string;
  sourcePath: string;
  snapshotSource: string;
  targetDir: string;
  resultsDir: string;
  casesPath: string;
  judgePath: string;
  fixturesDir: string;
  cases: EvalCase[];
}

export async function discoverTargets(): Promise<Omit<EvalTarget, "cases">[]> {
  const found: Omit<EvalTarget, "cases">[] = [];
  for (const [kind, names] of [["skills", skillNames], ["agents", agentNames]] as const) {
    for (const name of names) {
      const key = `${kind}/${name}`;
      const targetDir = path.join(EVALS_DIR, key);
      const casesPath = path.join(targetDir, "cases.jsonl");
      if (!(await exists(casesPath))) continue;
      const snapshotSource = path.join(kitRoot, "src", kind === "skills" ? key : `${key}.md`);
      found.push({
        kind,
        name,
        key,
        sourcePath: kind === "skills" ? path.join(snapshotSource, "SKILL.md") : snapshotSource,
        snapshotSource,
        targetDir,
        resultsDir: path.join(targetDir, "results"),
        casesPath,
        judgePath: path.join(targetDir, "judge.md"),
        fixturesDir: path.join(targetDir, "fixtures"),
      });
    }
  }
  return found;
}

export async function loadTarget(key: string): Promise<EvalTarget> {
  const all = await discoverTargets();
  const target = all.find((t) => t.key === key);
  if (!target) {
    throw new Error(
      `Unknown target "${key}". Available: ${all.map((t) => t.key).join(", ") || "(none)"}`,
    );
  }
  for (const file of [target.sourcePath, target.judgePath]) {
    if (!(await exists(file))) throw new Error(`Missing file for ${key}: ${file}`);
  }
  const cases = await readJsonl<EvalCase>(target.casesPath);
  const seen = new Set<string>();
  for (const c of cases) {
    if (!c.id || !c.prompt || typeof c.expectActivated !== "boolean") {
      throw new Error(`Invalid case in ${target.casesPath}: ${JSON.stringify(c)}`);
    }
    if (seen.has(c.id)) throw new Error(`Duplicate case id "${c.id}" in ${target.casesPath}`);
    seen.add(c.id);
    if (c.fixture && !(await exists(path.join(target.fixturesDir, c.fixture)))) {
      throw new Error(`Case "${c.id}" references missing fixture "${c.fixture}"`);
    }
  }
  return { ...target, cases };
}

export async function computeDatasetHash(casesPath: string, fixturesDir?: string): Promise<string> {
  const paths = [casesPath];
  if (fixturesDir && (await exists(fixturesDir))) paths.push(fixturesDir);
  return hashPaths(paths, { rootDir: path.dirname(casesPath) });
}

export async function computeJudgeHash(
  target: EvalTarget,
  judgeModel = process.env.EVAL_JUDGE_MODEL ?? "sonnet",
): Promise<string> {
  return hashPaths([target.judgePath], {
    rootDir: target.targetDir,
    extra: [`judgeModel:${judgeModel}`, "judgePromptVersion:v5"],
  });
}

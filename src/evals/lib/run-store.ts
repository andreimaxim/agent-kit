import type { PermissionMode } from "@anthropic-ai/claude-agent-sdk";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { appendJsonl, exists, readJsonl, writeJsonl } from "./fs.ts";
import type { Session } from "./session.ts";
import { computeDatasetHash, type EvalCase, type EvalTarget } from "./targets.ts";
import type { WorkspaceDiff } from "./workspace.ts";
import type { Grade } from "./metrics.ts";

export type SampleMode = "e2e" | "force-skill" | "baseline";

export interface Sample {
  caseId: string;
  trial: number;
  category: string;
  mode: SampleMode;
  session: Session;
  workspace: WorkspaceDiff;
  verifyError: string | null;
}

export interface Run {
  id: string;
  label: string;
  note: string;
  target: string;
  mode: SampleMode;
  systemPromptPreset: "claude_code";
  permissionMode: PermissionMode;
  maxBudgetUsd: number;
  status: "running" | "complete";
  trials: number;
  caseIds: string[];
  buildHash: string;
  datasetHash: string;
  model: string;
  sdkVersion: string;
  claudeCodeVersion?: string;
  loadedPlugins?: string[];
  judgeHash?: string;
  judgeModel?: string;
  latestGradeFile?: string;
}

export interface GradePassWriter {
  readonly relPath: string;
  append(grade: Grade): Promise<void>;
  finalize(grades: Grade[]): Promise<void>;
}

export function sampleKey(caseId: string, trial: number): string {
  return `${caseId}#${trial}`;
}

export function formatTimestamp(date = new Date()): string {
  return date.toISOString().replace(/[:.]/g, "-").slice(0, 19) + "Z";
}

export class RunStore {
  readonly target: EvalTarget;

  constructor(target: EvalTarget) {
    this.target = target;
  }

  runDir(runId: string): string {
    return path.join(this.target.resultsDir, runId);
  }

  private metaPath(runId: string): string {
    return path.join(this.runDir(runId), "run.json");
  }

  private samplesPath(runId: string): string {
    return path.join(this.runDir(runId), "samples.jsonl");
  }

  private gradesPath(runId: string): string {
    return path.join(this.runDir(runId), "grades.jsonl");
  }

  transcriptFilename(caseId: string, trial: number, trials: number): string {
    return trials > 1 ? `${caseId}-t${trial}.md` : `${caseId}.md`;
  }

  private async listIds(): Promise<string[]> {
    if (!(await exists(this.target.resultsDir))) return [];
    const entries = await readdir(this.target.resultsDir, { withFileTypes: true });
    const ids: string[] = [];
    for (const e of entries) {
      if (e.isDirectory() && (await exists(this.metaPath(e.name)))) {
        ids.push(e.name);
      }
    }
    return ids.sort();
  }

  async loadMeta(runId: string): Promise<Run> {
    const run: Run = JSON.parse(await readFile(this.metaPath(runId), "utf8"));
    if (run?.id !== runId || run.target !== this.target.key || run.systemPromptPreset !== "claude_code" ||
        !["e2e", "force-skill", "baseline"].includes(run.mode) || !["running", "complete"].includes(run.status) ||
        ![run.buildHash, run.datasetHash, run.model, run.sdkVersion, run.permissionMode, run.label].every(
          value => typeof value === "string" && value.length > 0,
        ) || typeof run.note !== "string" || !Number.isFinite(run.maxBudgetUsd) ||
        !Number.isInteger(run.trials) || run.trials < 1 || !Array.isArray(run.caseIds) ||
        !run.caseIds.every(id => typeof id === "string")) {
      throw new Error(`Invalid run metadata for ${this.target.key}: ${this.metaPath(runId)}`);
    }
    return run;
  }

  async saveMeta(run: Run): Promise<void> {
    await mkdir(this.runDir(run.id), { recursive: true });
    await writeFile(this.metaPath(run.id), JSON.stringify(run, null, 2) + "\n", "utf8");
  }

  async list(): Promise<Run[]> {
    const ids = await this.listIds();
    return Promise.all(ids.map((id) => this.loadMeta(id)));
  }

  async find(query?: string): Promise<Run> {
    const ids = await this.listIds();
    if (ids.length === 0) throw new Error(`No saved runs under ${this.target.resultsDir}`);
    const match = query ? ids.filter((id) => id.includes(query)).at(-1) : ids.at(-1);
    if (!match) throw new Error(`No run matched "${query}"`);
    return this.loadMeta(match);
  }

  private targetSnapshot(runId: string): string {
    return path.join(this.runDir(runId), this.target.kind === "skills" ? "target" : "target.md");
  }

  async previousTargetSnapshot() {
    for (const id of (await this.listIds()).reverse()) {
      const run = await this.loadMeta(id);
      if (run.mode === "baseline") continue;
      return { label: run.label, snapshotPath: this.targetSnapshot(id) };
    }
    return null;
  }

  private inputPaths(runId: string) {
    const dir = path.join(this.runDir(runId), "inputs");
    return { casesPath: path.join(dir, "cases.jsonl"), fixturesDir: path.join(dir, "fixtures") };
  }

  async create(
    opts: {
      label: string;
      note: string;
      mode: SampleMode;
      buildHash: string;
      trials: number;
      caseIds: string[];
      sdkVersion: string;
      model: string;
      permissionMode: PermissionMode;
      maxBudgetUsd: number;
    },
  ): Promise<Run> {
    const { target } = this;
    const id = `${formatTimestamp()}-${opts.label}`;
    const dir = this.runDir(id);
    await mkdir(target.resultsDir, { recursive: true });
    await mkdir(dir);

    if (opts.mode !== "baseline") {
      await cp(target.snapshotSource, this.targetSnapshot(id), { recursive: true });
    }

    const { casesPath, fixturesDir } = this.inputPaths(id);
    await cp(target.casesPath, casesPath);
    if (await exists(target.fixturesDir)) {
      await cp(target.fixturesDir, fixturesDir, { recursive: true });
    }

    const run: Run = {
      id,
      ...opts,
      target: target.key,
      systemPromptPreset: "claude_code",
      status: "running",
      datasetHash: await computeDatasetHash(casesPath, fixturesDir),
    };
    await this.saveMeta(run);
    return run;
  }

  async resolveInputs(runId: string) {
    const { casesPath, fixturesDir } = this.inputPaths(runId);
    const cases = await readJsonl<EvalCase>(casesPath);
    return { casesPath, fixturesDir, cases };
  }

  async loadSamples(runId: string): Promise<Sample[]> {
    const p = this.samplesPath(runId);
    return (await exists(p)) ? readJsonl<Sample>(p) : [];
  }

  async appendSample(runId: string, sample: Sample): Promise<void> {
    await appendJsonl(this.samplesPath(runId), sample);
  }

  async writeSamples(runId: string, samples: Sample[]): Promise<void> {
    await writeJsonl(this.samplesPath(runId), samples);
  }

  async loadGrades(runId: string): Promise<Grade[]> {
    const p = this.gradesPath(runId);
    return (await exists(p)) ? readJsonl<Grade>(p) : [];
  }

  async beginGradePass(runId: string, judgeHash: string): Promise<GradePassWriter> {
    const relPath = `grades/${formatTimestamp()}-${judgeHash}.jsonl`;
    const versionedPath = path.join(this.runDir(runId), relPath);
    await mkdir(path.dirname(versionedPath), { recursive: true });
    const latestPath = this.gradesPath(runId);

    return {
      relPath,
      append: async (grade: Grade) => {
        await appendJsonl(versionedPath, grade);
      },
      finalize: async (grades: Grade[]) => {
        await writeJsonl(versionedPath, grades);
        await writeJsonl(latestPath, grades);
      },
    };
  }

  async writeTranscript(
    runId: string,
    caseId: string,
    trial: number,
    trials: number,
    markdown: string,
  ): Promise<void> {
    const transcriptsDir = path.join(this.runDir(runId), "transcripts");
    await mkdir(transcriptsDir, { recursive: true });
    const fileName = this.transcriptFilename(caseId, trial, trials);
    await writeFile(path.join(transcriptsDir, fileName), markdown, "utf8");
  }

  async writeSummary(runId: string, markdown: string): Promise<string> {
    const summaryPath = path.join(this.runDir(runId), "summary.md");
    await writeFile(summaryPath, markdown, "utf8");
    return summaryPath;
  }

  async writeComparison(markdown: string): Promise<string> {
    await mkdir(this.target.resultsDir, { recursive: true });
    const outPath = path.join(this.target.resultsDir, "comparison.md");
    await writeFile(outPath, markdown, "utf8");
    return outPath;
  }
}

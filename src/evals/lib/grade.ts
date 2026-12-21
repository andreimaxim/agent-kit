import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  countQuestions,
  endsWithQuestion,
  findOutOfBoundsLineCitations,
  runDeterministicChecks,
  wordCount,
} from "./checks.ts";
import { runSession } from "./claude.ts";
import { listFiles, mapConcurrent } from "./fs.ts";
import {
  JUDGE_DIMS,
  summarizeGrades,
  type Grade,
  type JudgeVerdicts,
} from "./metrics.ts";
import { writeRunReport } from "./report.ts";
import { RunStore, type Run, type Sample } from "./run-store.ts";
import * as Session from "./session.ts";
import { reviewToolName, runtimeName } from "../../build/claude.ts";
import { computeJudgeHash, type EvalCase, type EvalTarget } from "./targets.ts";
import { formatNumberedFixtures, getFixtureLineCounts, runInWorkspace } from "./workspace.ts";

const JUDGE_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: Object.fromEntries(
    JUDGE_DIMS.map((dim) => [
      dim,
      {
        type: "object",
        // Put reason BEFORE pass so the model reasons before committing to a verdict
        properties: { reason: { type: "string" }, pass: { type: "boolean" } },
        required: ["reason", "pass"],
        additionalProperties: false,
      },
    ]),
  ),
  required: [...JUDGE_DIMS],
  additionalProperties: false,
};

export function formatTraceForJudge(session: Session.Session): string {
  // Blind the judge to Skill invocations and subagent types so verdicts stay unbiased.
  const visible = Session.toolCalls(session).filter((t) => t.name !== "Skill" && t.name !== reviewToolName);
  if (visible.length === 0) return "(no tool calls)";

  return visible
    .map((t) => {
      const status = t.denied ? " [DENIED]" : t.isError ? " [ERROR]" : "";
      const inputObj =
        t.name === "Agent" && "subagent_type" in t.input
          ? { ...t.input, subagent_type: "[redacted]" }
          : t.input;
      const inputStr = JSON.stringify(inputObj).slice(0, 600);
      const lines = [`- ${t.name}${status}: ${inputStr}`];
      if (t.result) {
        const snippet = t.result.replace(/\s+/g, " ").trim().slice(0, 1500);
        if (snippet) lines.push(`  result: ${snippet}`);
      }
      return lines.join("\n");
    })
    .join("\n");
}

export function targetWasActivated(
  calls: Session.ToolCallView[],
  target: Pick<EvalTarget, "kind" | "name">,
): boolean {
  const name = runtimeName(target.name);
  if (target.kind === "agents") {
    return calls.some((c) => {
      if (c.isError || c.denied) return false;
      if (c.name === reviewToolName && target.name === "reviewer") {
        // The mod spawns agents directly; failed or denied starts are not activations.
        return /"status"\s*:\s*"started"/.test(c.result ?? "");
      }
      return c.name === "Agent" && c.input.subagent_type === name;
    });
  }
  return calls.some((c) => c.name === "Skill" && c.input.skill === name);
}

export interface FixtureContext {
  filePaths?: string[];
  lineCounts: Map<string, number>;
  numberedFiles?: string;
}

export async function resolveFixtureContext(
  tc: EvalCase,
  fixturesDir: string,
): Promise<FixtureContext> {
  if (!tc.fixture) return { lineCounts: new Map() };
  const rawFixtureDir = path.join(fixturesDir, tc.fixture);

  if (!tc.setupCommand) {
    return {
      filePaths: await listFiles(rawFixtureDir),
      lineCounts: await getFixtureLineCounts(rawFixtureDir),
      numberedFiles: await formatNumberedFixtures(rawFixtureDir),
    };
  }

  const rawSetup = await formatNumberedFixtures(rawFixtureDir);
  const { value } = await runInWorkspace(
    rawFixtureDir,
    async (cwd) => ({
      filePaths: await listFiles(cwd),
      lineCounts: await getFixtureLineCounts(cwd),
      numberedFiles: await formatNumberedFixtures(cwd),
    }),
    { setupCommand: tc.setupCommand },
  );
  const numberedFiles = [
    value.numberedFiles,
    rawSetup ? `## Fixture Setup Reference (Pre-Setup Ground Truth)\n${rawSetup}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  return {
    filePaths: value.filePaths,
    lineCounts: value.lineCounts,
    numberedFiles,
  };
}

export function isPlaceholderVerdict(verdict: JudgeVerdicts): boolean {
  return JUDGE_DIMS.some((d) => {
    const entry = verdict[d];
    if (!entry || typeof entry.pass !== "boolean" || typeof entry.reason !== "string") return true;
    const reason = entry.reason.trim();
    return reason.length === 0 || /^placeholder\b/i.test(reason);
  });
}

export function buildJudgeInput(
  judgePrompt: string,
  tc: EvalCase,
  sample: Sample,
  run: Pick<Run, "model" | "maxBudgetUsd">,
  fixtureCtx: FixtureContext,
): string {
  // Use the snapshotted user request, never the SDK prompt with a forced invocation.
  const subjectModel = Session.resolvedModel(sample.session) || run.model;
  const subjectBudget = `$${(tc.maxBudgetUsd ?? run.maxBudgetUsd).toFixed(2)}`;
  const sections = [
    judgePrompt,
    `## Case Metadata\n- **Category:** ${tc.category}\n- **Subject runtime:** model=\`${subjectModel}\`, maxBudget=${subjectBudget} (evaluate any model or budget references in the assistant response against this subject runtime, not the judge's own environment)\n- **Changed files:** ${sample.workspace.changedFiles.join(", ") || "(none)"}`,
    `## User Prompt\n${tc.prompt}`,
    `## Accuracy Expectations (Domain Ground Truth)\n${tc.expected}`,
    `## Agent Tool Trace\n${formatTraceForJudge(sample.session)}`,
  ];

  if (fixtureCtx.numberedFiles) {
    sections.push(`## Workspace Files (Line-Numbered)\n${fixtureCtx.numberedFiles}`);
  }
  if (sample.workspace.diff) {
    sections.push(`## Post-Run Workspace Diff\n\`\`\`diff\n${sample.workspace.diff}\n\`\`\``);
  }
  sections.push(`## Assistant Response\n\`\`\`markdown\n${Session.finalText(sample.session)}\n\`\`\``);
  return sections.join("\n\n");
}

export async function gradeRun(
  target: EvalTarget,
  runId: string,
  concurrency: number,
): Promise<{ routingOk: boolean; qualityOk: boolean; infraErrors: number }> {
  const store = new RunStore(target);
  const run = await store.loadMeta(runId);
  const samples = await store.loadSamples(runId);
  const { cases, fixturesDir, casesPath } = await store.resolveInputs(runId);
  const caseById = new Map(cases.map((c) => [c.id, c]));

  const judgePrompt = (await readFile(target.judgePath, "utf8")).trim();
  const judgeModelRequest = process.env.EVAL_JUDGE_MODEL ?? "sonnet";
  const judgeHash = await computeJudgeHash(target, judgeModelRequest);
  let resolvedJudgeModel = judgeModelRequest;

  const passWriter = await store.beginGradePass(runId, judgeHash);
  console.log(`\nGrading ${run.id} (${samples.length} samples, judge=${judgeHash})...`);

  const fixtureCache = new Map<string, Promise<FixtureContext>>();
  const getFixtureContext = (tc: EvalCase): Promise<FixtureContext> => {
    let pending = fixtureCache.get(tc.id);
    if (!pending) {
      pending = resolveFixtureContext(tc, fixturesDir);
      fixtureCache.set(tc.id, pending);
    }
    return pending;
  };

  const grades = await mapConcurrent(samples, concurrency, async (sample) => {
    const tc = caseById.get(sample.caseId);
    if (!tc) throw new Error(`Sample "${sample.caseId}" missing from ${casesPath}`);

    const fixtureCtx = await getFixtureContext(tc);
    const fixtureFilePaths = fixtureCtx.filePaths;
    const fixtureLineCounts = fixtureCtx.lineCounts;

    const output = Session.finalText(sample.session);
    const calls = Session.toolCalls(sample.session);
    const activated = targetWasActivated(calls, target);
    const routingPass = sample.mode === "e2e" ? activated === tc.expectActivated : true;
    const deterministicFailures = runDeterministicChecks(tc, sample, { fixtureFilePaths, calls });
    const checksPass = deterministicFailures.length === 0;
    const lineCitationErrors = findOutOfBoundsLineCitations(output, fixtureLineCounts);

    let judge: JudgeVerdicts | undefined;
    let judgeError: string | undefined;
    let judgeCostUsd = 0;

    if (tc.expected && !Session.isSessionError(sample.session)) {
      const judgeInput = buildJudgeInput(judgePrompt, tc, sample, run, fixtureCtx);
      for (let attempt = 0; attempt < 2; attempt++) {
        const judgeSession = await runSession({
          prompt: judgeInput,
          cwd: tmpdir(),
          tools: [],
          model: judgeModelRequest,
          maxBudgetUsd: 0.25,
          jsonSchema: JUDGE_SCHEMA,
        });

        judgeCostUsd += Session.totalCostUsd(judgeSession);
        const model = Session.resolvedModel(judgeSession);
        if (model) resolvedJudgeModel = model;

        const out = Session.structuredOutput(judgeSession);
        if (Session.isSessionError(judgeSession) || !out) {
          judgeError =
            Session.sessionErrors(judgeSession).join("; ") ||
            Session.finalText(judgeSession) ||
            "Empty judge structured output";
          break;
        }
        const parsed = out as JudgeVerdicts;
        if (isPlaceholderVerdict(parsed)) {
          if (attempt === 0) continue;
          judgeError = "Judge returned placeholder or empty reasoning";
          break;
        }
        judge = parsed;
        break;
      }
    }

    const qualityPass = tc.expected
      ? checksPass && !judgeError && judge !== undefined && JUDGE_DIMS.every((d) => judge![d].pass)
      : null;

    const rIcon = routingPass ? "R✔" : "R✖";
    const qIcon = qualityPass === null ? (checksPass ? "Q—" : "C✖") : qualityPass ? "Q✔" : "Q✖";
    const trialTag = run.trials > 1 ? ` [t${sample.trial}]` : "";
    console.log(`  [${rIcon} ${qIcon}] ${tc.id}${trialTag} (${wordCount(output)}w, act=${activated})`);
    for (const f of deterministicFailures) console.log(`      ↳ [check] ${f}`);
    for (const l of lineCitationErrors) console.log(`      ↳ [line-cite] ${l}`);
    if (judgeError) console.log(`      ↳ [judge-err] ${judgeError}`);
    if (judge) {
      for (const d of JUDGE_DIMS) {
        if (!judge[d].pass) console.log(`      ↳ [${d}] ${judge[d].reason}`);
      }
    }

    const grade: Grade = {
      caseId: tc.id,
      trial: sample.trial,
      category: tc.category,
      activated,
      expectActivated: tc.expectActivated,
      routingPass,
      checksPass,
      qualityPass,
      deterministicFailures,
      lineCitationErrors,
      ...(judgeError ? { judgeError } : {}),
      judge,
      judgeCostUsd,
      words: wordCount(output),
      questionCount: countQuestions(output),
      endsWithQuestion: endsWithQuestion(output),
      costUsd: Session.totalCostUsd(sample.session),
    };

    await passWriter.append(grade);
    return grade;
  });

  await passWriter.finalize(grades);
  run.judgeHash = judgeHash;
  run.judgeModel = resolvedJudgeModel;
  run.latestGradeFile = passWriter.relPath;
  await store.saveMeta(run);

  const summaryPath = await writeRunReport(store, run, samples, grades);
  const { routing, quality } = summarizeGrades(grades);
  const passAt1 =
    quality.totalTrials > 0 && quality.passRate !== null
      ? `${Math.round(quality.passRate * 100)}% (${quality.passedTrials}/${quality.totalTrials})`
      : "—";
  console.log(
    `Summary: routing pos=${routing.tp}/${routing.tp + routing.fn} negFP=${routing.fp}/${routing.fp + routing.tn} | quality pass@1=${passAt1} pass^${run.trials}=${quality.passAllCases}/${quality.totalCases} → ${summaryPath}`,
  );

  return {
    routingOk: grades.every((g) => g.routingPass),
    qualityOk: grades.every((g) => g.qualityPass !== false && g.checksPass),
    infraErrors: grades.filter((g) => Boolean(g.judgeError)).length,
  };
}

export async function runGrade(
  target: EvalTarget,
  opts: { all: boolean; run?: string; concurrency: number },
): Promise<{ ok: boolean; infraErrors: number }> {
  const store = new RunStore(target);
  const selected = opts.all ? await store.list() : [await store.find(opts.run)];

  let allOk = true;
  let infraErrors = 0;
  for (const r of selected) {
    const res = await gradeRun(target, r.id, opts.concurrency);
    if (!res.routingOk || !res.qualityOk) allOk = false;
    infraErrors += res.infraErrors;
  }
  return { ok: allOk, infraErrors };
}

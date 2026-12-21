import { parseArgs } from "node:util";
import { runCompare } from "./lib/compare.ts";
import { gradeRun, runGrade } from "./lib/grade.ts";
import { runRoutingEval } from "./lib/routing.ts";
import type { SampleMode } from "./lib/run-store.ts";
import { runSample } from "./lib/sample.ts";
import { discoverTargets, loadTarget } from "./lib/targets.ts";

type Command = "sample" | "grade" | "compare" | "eval" | "routing";

async function printHelp(): Promise<void> {
  const targets = await discoverTargets();
  console.log(`Usage:
  npm run evals:sample  -- <target> [options]   Step 1: run cases and save samples
  npm run evals:grade   -- <target> [options]   Step 2: grade latest (or --run / --all)
  npm run evals:compare -- <target>             Step 3: compare all runs into comparison.md
  npm run evals         -- <target> [options]   Full loop: sample -> grade -> compare
  npm run evals:routing -- [options]            Skill routing eval + confusion matrix

Targets (skills/<name> or agents/<name>):
${targets.map((t) => `  - ${t.key}`).join("\n") || "  (none)"}

Options:
  --trials <k>            Trials per case (default: 1)
  --label <slug>          Override Haiku auto-generated run label
  --note <text>           Override run note
  --case <substring>      Filter cases by id/category (sample only)
  --baseline              Build agent-kit without this skill or agent
  --force-skill           Force /agent-kit:<name> or select the agent on positive cases
  --resume <run>          Resume an interrupted sample run
  --run <name>            Run folder/substring to grade (grade only)
  --all                   Re-grade every saved run (grade only)
  --strict                Exit non-zero if any routing or quality check fails
  --concurrency <n>       Max parallel calls (default: 3)
  -h, --help              Show help`);
}

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  strict: true,
  options: {
    trials: { type: "string", default: "1" },
    label: { type: "string" },
    note: { type: "string" },
    case: { type: "string" },
    baseline: { type: "boolean", default: false },
    "force-skill": { type: "boolean", default: false },
    resume: { type: "string" },
    run: { type: "string" },
    all: { type: "boolean", default: false },
    strict: { type: "boolean", default: false },
    concurrency: { type: "string", default: "3" },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (values.help || positionals.length === 0) {
  await printHelp();
  process.exit(values.help ? 0 : 1);
}

const commands: Command[] = ["sample", "grade", "compare", "eval", "routing"];
const command = positionals.shift() as Command;
if (!commands.includes(command) || positionals.length !== (command === "routing" ? 0 : 1)) {
  await printHelp();
  process.exit(1);
}

const concurrency = Math.max(1, Number(values.concurrency) || 3);
const trials = Math.max(1, Number(values.trials) || 1);

if (command === "routing") {
  const { ok, infraErrors } = await runRoutingEval({
    trials,
    caseFilter: values.case,
    label: values.label,
    concurrency,
  });
  process.exit(infraErrors > 0 || (values.strict && !ok) ? 1 : 0);
}

if (values.baseline && values["force-skill"]) {
  throw new Error("Cannot force a target that --baseline removes");
}
const target = await loadTarget(positionals[0]);
if (command === "compare") {
  await runCompare(target);
} else if (command === "grade") {
  const { ok, infraErrors } = await runGrade(target, {
    all: values.all,
    run: values.run,
    concurrency,
  });
  if (infraErrors > 0 || (values.strict && !ok)) process.exitCode = 1;
} else {
  const mode: SampleMode = values.baseline ? "baseline" : values["force-skill"] ? "force-skill" : "e2e";
  const runId = await runSample(target, {
    mode,
    trials,
    caseFilter: values.case,
    label: values.label,
    note: values.note,
    resume: values.resume,
    concurrency,
  });
  if (command === "sample") {
    console.log(`Next: npm run evals:grade -- ${target.key} --run ${runId}`);
  } else {
    const { routingOk, qualityOk, infraErrors } = await gradeRun(target, runId, concurrency);
    if (infraErrors > 0 || (values.strict && (!routingOk || !qualityOk))) process.exitCode = 1;
    await runCompare(target);
  }
}

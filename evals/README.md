# Evals

The evaluation harness runs Claude Code skills and agents through the Claude Agent SDK on Node 24, grades each run with deterministic checks and a blinded model judge, and compares runs in Markdown reports.

## Layout

Each evaluation suite mirrors its target in `plugins/`:

```
evals/<plugin>/skills|agents/<name>/
  cases.jsonl     Test cases, fixtures, and domain expectations
  fixtures/       Workspace directories copied into isolated temp folders
  judge.md        Rubric for the blinded model judge
  results/        Saved experiments, one directory per run
```

Cases in `cases.jsonl` can optionally set `setupCommand` (run inside the copied temp workspace with isolated git config before snapshotting and during grading, useful for git history or branch fixtures), `verifyCommand` (run after the subject finishes), and per-case `maxBudgetUsd` or `timeoutMs` overrides for multi-agent or long-running workflows.

Each run writes its metadata (`run.json`), snapshotted inputs (`inputs/`), target snapshot (`target.md` and `target/`), full SDK sessions (`samples.jsonl`), versioned grade passes (`grades/` and `grades.jsonl`), per-case transcripts (`transcripts/`), and `summary.md`.

## Saving results in Git

Keep the run metadata, exact inputs, target versions, individual outcomes (including errors), and any grades together. Record which runs to compare and any limits on the evidence. See the [workflow routing trials](routing/results/2026-12-18-workflow/) and [shaping samples](plan-and-build/skills/shaping/results/).

This repository is public. Git ignores new `samples.jsonl` files and generated transcripts and reports. Before staging a run:

1. Check every tool call, including nested agents and shell commands, for access outside the fixture. A temporary directory can inherit the parent checkout's Git state. Flag affected trials even if you remove the output.
2. Review prompts, answers, diffs, traces, errors, and grades for private data. Keep only fields you can publish. Remove reasoning blocks, signatures, local identifiers, and unrelated file contents. Keep the originals private.
3. Compare the sanitized copy with the original for case and trial coverage, final answers, and deterministic check outcomes. Inspect the staged diff. Only force-add a specific `samples.jsonl` after replacing it with the reviewed copy.

## Commands

Run the full loop or run each step on its own:

```bash
npm run evals         -- write-for-people:naming-things --trials 2
npm run evals:sample  -- write-for-people:naming-things --baseline --trials 2
npm run evals:grade   -- write-for-people:naming-things --run <substring>
npm run evals:compare -- write-for-people:naming-things
npm run evals:routing -- --trials 2 --concurrency 6
```

`npm run evals:routing` loads all plugins simultaneously against `evals/routing/cases.jsonl` (covering every skill, key boundary pairs, and `none` controls), stops right after the routing decision with no LLM judge calls, and writes a confusion matrix and per-skill recall/false-positive table under `evals/routing/results/`.

Common flags:

- `--trials <k>`: number of trials per case (default `1`).
- `--baseline`: run a leave-one-out baseline with all other plugins loaded and the target removed. Add `--no-plugins` to load no plugins at all.
- `--force-skill`: prefix positive prompts with `/<plugin>:<name>` to isolate skill body behavior from routing.
- `--case <substring>`: filter cases by ID or category during sampling.
- `--resume <run>`: finish an interrupted sample run from its saved `samples.jsonl`.
- `--all`: re-grade every saved run under the current `judge.md` (with `evals:grade`).

Run offline harness checks with `npm run typecheck` and `npm run test:evals`.

## Custom experiments with local plugins

The eval CLI selects plugins by run mode. When you call `runSession` in `evals/lib/claude.ts` directly, you can pass the complete list of SDK configs (`SdkPluginConfig[]`) in `plugins`. Point each `path` at a trusted plugin root containing skills, agents, or both.

```ts
await runSession({
  cwd,
  prompt,
  skills: "all",
  plugins: [{ type: "local", path: pluginRoot }],
});
```

With `plugins: []`, the harness supplies no plugins. Keep the plugin directories unchanged through all retries. Clean up any temporary directories yourself after `runSession` finishes.

## Sessions with background agents

Read the SDK stream to the end. The parent can still be processing replies when the last subagent finishes. `queued_turn_count` counts user messages and excludes system notifications, so it can be zero while replies are pending.

For a pilot that needs interactive tool approvals, pass `query` a finite async iterable that yields the user prompt once and returns. Let the SDK close the stream. Use `Session.turnResult` for each result so an empty notification after the final answer doesn't replace it.

## Methodology

### Leave-one-out control and environment parity

Candidate runs are compared against a leave-one-out baseline (`--baseline`) rather than a zero-plugin run. Removing every plugin measures the whole bundle instead of the target skill, because sibling plugins can activate on near-misses and change response length or structure. Subjects also run with the `claude_code` system prompt preset and full Claude Code toolset under `permissionMode: "auto"` (with a `$1.00` default per-sample budget) so eval behavior matches real Claude Code sessions.

Comparison deltas (`vs Base`) appear only when a candidate and baseline share the same `datasetHash`, judged case cohort, model, system prompt preset, permission mode, budget, and `judgeHash`. Separating `datasetHash` from `judgeHash` keeps rubric changes distinct from prompt or fixture changes.

### Separating routing from instruction quality

Routing changes (frontmatter description edits) and body changes (skill instructions) are tested separately. Running `--force-skill` isolates whether the body improves answers once invoked, while running `e2e` tests whether the description triggers at the right times without false activations. Editing both in the same experiment makes it impossible to tell which edit caused a gain or regression.

### Case-level paired analysis and trial budgets

The statistical unit of comparison is the case, not the repeated trial. Reports pair each candidate against its compatible baseline case by case (`W/T/L` wins, ties, and losses) alongside `pass@1` and `pass^k`, and `pass^k` is compared only at the same `k`.

Two trials (`k=2`) serve as an iteration screen rather than proof of a small gain. Spending higher `k` on every case wastes budget repeating cases that already pass unanimously at baseline. Instead, spend extra trials on non-unanimous decision cases, or spend that budget adding new independent case families. Run an unchanged A/A repeat to measure the noise floor before trusting a small lift.

### Case design and negative controls

Easy cases that already pass at baseline remain in the suite as regression guards, while new cases target behaviors that the baseline gets wrong without telegraphing the answer in the prompt. Suites include negative controls: near-misses that should not activate the target, and cases where the user's current name or framing should stay unchanged. Avoid broadening a skill's description to rescue a routing miss on a case that already passes without activation, because broader triggers invite false positives on nearby tasks.

### Blinded and calibrated judging

The judge does not see `Skill` tool calls or forced `/<plugin>:<name>` prefixes, so verdicts depend on the response, workspace files, tool trace, and diff rather than knowing a skill ran. Rubrics avoid wording copied from the skill so they measure outcome quality rather than compliance with a house style. Deterministic checks (required file reads, forbidden edits, and verification commands) run separately from the model judge and apply to near-miss cases too, while out-of-bounds line-citation warnings are surfaced alongside `grounding`.

Before trusting a new or edited rubric, check it against ground truth. First, label a blind sample of saved responses by hand and check agreement per dimension. Second, feed synthetic known-bad answers to verify that a dimension with a 100% pass rate can actually fail. Third, re-grade the same frozen samples multiple times (using versioned grade passes) to measure the judge's flip rate.

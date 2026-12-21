# Evals

The evaluation harness runs Claude Code skills and agents through the Claude Agent SDK on Node 24, grades each run with deterministic checks and a blinded model judge, and compares runs in Markdown reports.

## Layout

Use the exact target key `skills/<name>` or `agents/<name>`. A suite mirrors `src/skills/<name>/SKILL.md` or `src/agents/<name>.md`:

```
src/evals/<target>/
  cases.jsonl     Test cases, fixtures, and domain expectations
  fixtures/       Workspace directories copied into isolated temp folders
  judge.md        Rubric for the blinded model judge
  results/        Saved experiments, one directory per run
```

Cases in `cases.jsonl` can optionally set `setupCommand` (run inside the copied temp workspace with isolated git config before snapshotting and during grading, useful for git history or branch fixtures), `verifyCommand` (run after the subject finishes), and per-case `maxBudgetUsd` or `timeoutMs` overrides for multi-agent or long-running workflows.

Each run writes its metadata (`run.json`), snapshotted inputs (`inputs/`), SDK sessions (`samples.jsonl`), versioned grade passes (`grades/` and `grades.jsonl`), per-case transcripts (`transcripts/`), and `summary.md`. Candidate runs also save the canonical skill directory (`target/`) or agent definition (`target.md`). Grading and resuming use only the run's saved cases and fixtures.

`src/evals/archive/` contains retired suites and historical experiments. Discovery, grading and comparisons never read it.

## Saving results in Git

Keep the run metadata, exact inputs, target versions, individual outcomes (including errors), and any grades together. Record which runs to compare and any limits on the evidence. See the archived [workflow routing trials](archive/routing/results/2026-12-18-workflow/) and [shaping samples](archive/skills/shaping/results/).

This repository is public. Git ignores new `samples.jsonl` files and generated transcripts and reports. Before staging a run:

1. Check every tool call, including nested agents and shell commands, for access outside the fixture. A temporary directory can inherit the parent checkout's Git state. Flag affected trials even if you remove the output.
2. Review prompts, answers, diffs, traces, errors, and grades for private data. Keep only fields you can publish. Remove reasoning blocks, signatures, local identifiers, and unrelated file contents. Keep the originals private.
3. Compare the sanitized copy with the original for case and trial coverage, final answers, and deterministic check outcomes. Inspect the staged diff. Only force-add a specific `samples.jsonl` after replacing it with the reviewed copy.

## Commands

List active suites with `npm run evals -- --help`. Sampling and routing build a fresh Claude package from the working tree in a temporary directory. The harness hashes the staged files as `buildHash`, shares the build across trials and retries, then removes it. No release build is needed. The following commands use paid model calls except for comparison:

```bash
npm run evals         -- skills/naming-things --baseline --trials 2
npm run evals         -- skills/naming-things --trials 2
npm run evals:sample  -- agents/reviewer --trials 2 --label review
npm run evals:grade   -- agents/reviewer --run review
npm run evals:compare -- agents/reviewer
npm run evals:routing -- --trials 2 --concurrency 6
```

`npm run evals:routing` loads the entire kit against `src/evals/routing/cases.jsonl`, including skills without dedicated suites. It stops at the first `Skill` decision, skips the model judge, and writes a confusion matrix and per-skill recall and false positives under `src/evals/routing/results/`. Routing labels use Claude runtime names (`agent-kit:<name>`) or `none`.

Common flags:

- `--trials <k>`: number of trials per case (default `1`).
- `--baseline`: omit just the target skill or agent, including its registration, from the build.
- `--force-skill`: on positive cases only, prefix the prompt with `/agent-kit:<name>` for skills or select `agent-kit:<name>` as the SDK agent for agents.
- `--case <substring>`: filter cases by ID or category during sampling.
- `--resume <run>`: finish an interrupted sample run from its saved `samples.jsonl`. The staged build must match the original hash.
- `--all`: re-grade every saved run under the current `judge.md` (with `evals:grade`).

Run offline harness checks with `npm run typecheck` and `npm run test:evals`.

## Sessions with background agents

Read the SDK stream to the end. The parent can still be processing replies when the last subagent finishes. `queued_turn_count` counts user messages and excludes system notifications, so it can be zero while replies are pending.

For a pilot that needs interactive tool approvals, pass `query` a finite async iterable that yields the user prompt once and returns. Let the SDK close the stream. Use `Session.turnResult` for each result so an empty notification after the final answer doesn't replace it.

## Methodology

### Leave-one-out control and environment parity

Compare each candidate against a leave-one-out baseline (`--baseline`) from the same source revision. Removing the entire kit would conflate the target with sibling skills or agents that activate on near-misses. Subjects run with the `claude_code` preset and toolset under `permissionMode: "auto"` with a `$1.00` default per-sample budget. For agent suites, routing counts direct agent calls and confirmed reviewer starts from the review dispatch tool.

Comparison deltas (`vs Base`) appear only when a candidate and baseline share the same `datasetHash`, judged case cohort, model, system prompt preset, permission mode, budget, and `judgeHash`. Separating `datasetHash` from `judgeHash` keeps rubric changes distinct from prompt or fixture changes.

### Separating routing from instruction quality

Routing changes (frontmatter description edits) and body changes (skill instructions) are tested separately. Running `--force-skill` isolates whether the body improves answers once invoked, while running `e2e` tests whether the description triggers at the right times without false activations. Editing both in the same experiment makes it impossible to tell which edit caused a gain or regression.

### Case-level paired analysis and trial budgets

The statistical unit of comparison is the case, not the repeated trial. Reports pair each candidate against its compatible baseline case by case (`W/T/L` wins, ties, and losses) alongside `pass@1` and `pass^k`, and `pass^k` is compared only at the same `k`.

Two trials (`k=2`) serve as an iteration screen rather than proof of a small gain. Spending higher `k` on every case wastes budget repeating cases that already pass unanimously at baseline. Instead, spend extra trials on non-unanimous decision cases, or spend that budget adding new independent case families. Run an unchanged A/A repeat to measure the noise floor before trusting a small lift.

### Case design and negative controls

Easy cases that already pass at baseline remain in the suite as regression guards, while new cases target behaviors that the baseline gets wrong without telegraphing the answer in the prompt. Suites include negative controls: near-misses that should not activate the target, and cases where the user's current name or framing should stay unchanged. Avoid broadening a skill's description to rescue a routing miss on a case that already passes without activation, because broader triggers invite false positives on nearby tasks.

### Blinded and calibrated judging

The judge receives the saved case prompt without any forced prefix. The harness omits `Skill` and review dispatch calls and redacts subagent types from the trace. Rubrics avoid wording copied from the skill so they measure outcome quality rather than compliance with a house style. Deterministic checks (required file reads, forbidden edits, and verification commands) run separately from the model judge and apply to near-miss cases too, while out-of-bounds line-citation warnings are surfaced alongside `grounding`.

Before trusting a new or edited rubric, check it against ground truth. First, label a blind sample of saved responses by hand and check agreement per dimension. Second, feed synthetic known-bad answers to verify that a dimension with a 100% pass rate can actually fail. Third, re-grade the same frozen samples multiple times (using versioned grade passes) to measure the judge's flip rate.

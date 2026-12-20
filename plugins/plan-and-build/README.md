# plan-and-build

Ask Claude Code for a change in ordinary language. For example:

> Our monitor gets a 500 from `/health?verbose=1` even though the tests are green. Can you fix it? Keep the plain `/health` response as it is. Please try it over HTTP too.

Claude can select `workflow` from the request alone. No repository `CLAUDE.md`, user rules, startup hook or Claude Code Workflows setting is required. Selection is a model decision. To start explicitly, use `/plan-and-build:workflow` followed by your request.

## What you approve

Claude checks the request against the code and asks about decisions that affect behavior, scope or constraints. The main agent runs an experiment in a disposable detached Git worktree every time it shapes a change. A small fix may need only a quick reproduction and trial correction. A change spanning components may need an experiment across them.

A separate reviewer checks the draft before you see the plan covering `Goal`, `Behavior`, `Approach` and optional `Constraints & Risks`.

You approve the outcome and constraints. For example, a CSV export must finish within the agreed time, keep the current format and require no new service. A prototype shows one way to meet those requirements. The implementer can choose another. If you supply an already approved technical plan, Claude checks that it still fits and asks again only if a decision changes.

## What happens after approval

The main conversation keeps the plan and coordinates four subagents:

- The `implementer` owns design, preparatory refactoring, code, tests and the project's deterministic checks.
- The `prover` compares the actual system before and after when you request proof or the checks leave a runtime question open. For example, a passing test of a JSON helper doesn't establish what the HTTP server returns.
- Fresh `reviewer` agents read the plan and diff in parallel to look for regressions, security issues, missing tests and design or convention problems. They don't receive the prover's conclusions.
- The `writer` edits the plan before approval and prepares a review brief from the final diff and evidence. It can use `write-for-people:plain-writing` when that plugin is installed.

Confirmed failures go back to the implementer. Claude repeats checks, rechecks affected runtime behavior and reviews the updated diff. The result is a brief you can use before reading the diff, with the changes left in your working tree. Claude asks if a fix would change the agreement or if it cannot proceed.

## Other entry points

- `/plan-and-build:shaping` plans or revises a change without starting implementation.
- `/plan-and-build:reviewing-changes` reviews a branch, diff or pull request without editing it.
- `/plan-and-build:proving-changes` asks a fresh `prover` to verify an existing change and presents the evidence and its limits.

Questions, isolated snippets, routine dependency upgrades and trivial copy edits don't call for the full workflow.

## Tools and permissions

The plugin contains Markdown instructions and references. Claude Code's permissions still apply to file access, Git, builds, tests, local services and temporary worktrees. Approval of a plan does not authorize commits, pushes, deployments or writes to shared systems.

## Sources

The workflow draws on [Shape Up](https://basecamp.com/shapeup), [pstack](https://github.com/cursor/plugins/tree/main/pstack), Bryan Cantrill's [Execution in the Kingdom of Agents](https://speakerdeck.com/bcantrill/execution-in-the-kingdom-of-agents-reflections-on-abstraction-and-complexity) and Boris Tane's [Outcome driven development](https://outcomedrivendevelopment.com/).

The subagents draw on Amp's subagent patterns, [proving-changes](https://github.com/ampcode/official-plugins/blob/main/skills/proving-changes/SKILL.md) and Brendan Gregg's [benchmarking checklist via pstack](https://github.com/cursor/plugins/blob/main/pstack/skills/benchmark-checklist/SKILL.md).

## License

MIT. See [LICENSE](LICENSE).

# Agent Kit

Agent Kit gives Claude Code, Antigravity and Amp the same skills and agents. One release contains the instructions and the platform code that runs them. [Install or update Agent Kit](INSTALL.md).

For example, ask “Review the current diff against the approved plan.” The main agent reads the change, selects the review criteria and gives each reviewer one independent brief. It checks the findings against the code before reporting them. A code review can run five subagents and incur model charges.

| Task | Skills |
| --- | --- |
| Plan and ship a change | `workflow`, `shaping`, `proving-changes`, `reviewing-changes` |
| Explain code and write for people | `explaining-code`, `naming-things`, `plain-writing` |
| Design skills, agents and evals | `building-skills`, `building-agents`, `writing-prompts`, `generating-scenarios` |

The implementer changes code and tests. The prover independently checks behavior. The reviewer challenges a plan or change. The writer edits the plan and drafts the final brief. They work under the host's permissions. Claude Code loads them as plugin agents from `agents/`, and the caller decides when to start them.

## Develop in `src/`

Use Node 24 and npm. Run `npm ci` and `npm run check` to rebuild the packages, typecheck, run the offline tests and validate the Claude marketplace and plugin. With `agy`, Git, Bash and `jq` installed, run `bash src/build/install.test.sh` to test Claude and Antigravity installation in a disposable home. No model account is required for these checks.

Edit skills under `src/skills/` and roles under `src/agents/`. The generators in `src/build/` resolve `{{skill:name}}` and `{{agent:name}}` to each client's names. In Claude Code, the caller launches the reviewers in parallel and gives each the absolute path to its review profile. In Antigravity and Amp, the caller writes each brief with the profile's contents. Antigravity starts one native reviewer subagent per brief. Amp exposes one tool per role and rejects calls from mismatched skill releases.

The [eval harness](src/evals/README.md) builds a temporary Claude package from source. Use `npm run evals -- --help` to list available suites. Sampling and model grading cost money.

## Release from `main`

Keep generated `plugins/` and `.claude-plugin/marketplace.json` out of ordinary source commits. They hold the most recent release. `npm run build` replaces the entire `plugins/` directory. CI builds and tests source changes even when the committed release stays unchanged.

1. In GitHub **Settings > Actions > General**, enable **Allow GitHub Actions to create and approve pull requests** if you want automatic PR creation. The workflow never approves or merges a PR.
2. In **Actions > Agent Kit**, select **Run workflow** on `main`. Select patch, minor or major. The workflow checks the new version, pushes a temporary `release/vX.Y.Z` branch and opens one PR. If repository policy blocks PR creation, use the comparison link in the workflow summary to open it yourself.
3. Review the generated files together. Merge only while the PR is current with `main`. CI checks the committed packages against a fresh build before tagging the release `vX.Y.Z` on `main`.

Claude can sync the marketplace after publication. Antigravity and Amp update on request. Each client reports its own active version. Publishing a Git tag does not update every device.

## Sources and license

The workflow draws on [Shape Up](https://basecamp.com/shapeup), [pstack](https://github.com/cursor/plugins/tree/main/pstack), Bryan Cantrill's [Execution in the Kingdom of Agents](https://speakerdeck.com/bcantrill/execution-in-the-kingdom-of-agents-reflections-on-abstraction-and-complexity) and Boris Tane's [Outcome driven development](https://outcomedrivendevelopment.com/). Verification draws on Amp's [proving-changes](https://github.com/ampcode/official-plugins/blob/main/skills/proving-changes/SKILL.md) and Brendan Gregg's benchmarking checklist. Scenario generation draws on [Shreya Shankar and Hamel Husain's guide](https://hamel.dev/blog/posts/evals-faq/what-is-the-best-approach-for-generating-synthetic-data.html) and [course materials](https://github.com/ai-evals-course/evals-skills/tree/main/skills/generate-synthetic-data).

The writing skills draw on HumanLayer's `show-me`, Amp's `explaining-code`, Koleman Nix's “How to name things,” and Lauren Tan's `reframe`. `plain-writing` adapts Shreya Shankar's “Five Principles for Generating Readable AI Text in Bulk” and the rules from `docwriter-org/plain-writing-skill`. The MIT [license](LICENSE) covers the original material and adapted writing rules, excluding the article and transcribed figures.

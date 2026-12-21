# Workflow routing, 2026-12-18

On incident prompts asking for a fix, Opus 5.5 invoked `plan-and-build:workflow` in 35 of 40 trials with v5 and 25 of 40 with v3. It attempted a direct edit in 5 and 14 trials respectively. Across the ten incident families, v5 won seven, tied two and lost one. **v5 remains a candidate.** These prompts informed the rewrite, so this comparison does not measure performance on unseen incidents.

## What the trials measured

| File | Design | Workflow calls on change requests |
| --- | --- | --- |
| [General](general/v3-v4-k10.jsonl) | 20 prompts × 10 trials × 2 versions | v3 92/100, v4 90/100 |
| [Incidents](incidents/v3-k10.jsonl) | 10 families × 3 requests × 10 trials | v3 114/200 |
| [Same incidents](incidents/v3-v5-k2.jsonl) | 10 families × 3 requests × 2 trials × 2 versions | v3 25/40, v5 35/40 |

Count `invokedSkills` containing `plan-and-build:workflow` where `category` is `workflow`. The `pass` field scores the whole expected route, including other skills and agents. Each incident pairs a direct fix request (`fix`) with investigation plus a fix (`both`) and diagnosis alone (`diagnose`). Neither arm of the v3/v5 comparison triggered workflow on diagnosis alone, but five of those 40 trials hit the turn limit.

The paired runs alternated which version went first per prompt. Pair by `caseId` and `trial`; `position` records order. The general file uses `variant` for the version. The incident files use `variant` for the request and `version` for the candidate (always v3 when absent). In the v3-only run, `position` records order within a family.

The trials used `claude-opus-5-5`, the `claude_code` preset, no settings sources, `dontAsk`, a $0.45 cap and a 75-second timeout. The runner allowed exploration and stopped on a skill call, a namespaced agent call, an `Edit` or `Write` attempt, or the end of the query (four turns maximum). It recorded tool names, not shell arguments or outputs. This measures routing, not whether the edit succeeded or the workflow finished. An early stop can leave `costUsd` at zero because the SDK never returned a total.

## Inputs

The [staged plugin](variants/plan-and-build/) contains [v3](variants/plan-and-build/skills/workflow/SKILL.md). For [v2](variants/workflow-v2.md), [v4](variants/workflow-v4.md) or [v5](variants/workflow-v5.md), substitute that file for `skills/workflow/SKILL.md`. The sibling plugins were `write-for-people`, `write-for-models` and `measure-and-improve` (repository revision `5f5756953e22`). These snapshots are separate from the installed plugins and the live routing suite.

Start each trial with a fresh `main` branch and commit the contents of `fixtures/<id>` for [general cases](general/cases.jsonl) or `fixtures/<family>` for [incidents](incidents/cases.jsonl). The general runner used the case ID even where the prompt record has a `fixture` field. Four cases then applied [overlays](general/overlays/) relative to the fixture root:

| Case | State at the prompt |
| --- | --- |
| 04 | Commit `allow corp email admins` on `feat/auth-check`. |
| 09 | Commit `handle portrait EXIF orientation` on `fix/exif-portrait`. |
| 13 | Leave the form change uncommitted. |
| 17 | Commit `flush rename events immediately` on `main`, then `add readme` separately. |

The [six pilots](general/pilots/) contain a further 240 records, two trials per general prompt per file. `results-baseline.json` used Sonnet 5.5 without the stubs. The Opus pilots used stubs; `v3-aa` repeats v3 unchanged. The original baseline skill text wasn't preserved. Keep the pilots separate from the paired comparisons.

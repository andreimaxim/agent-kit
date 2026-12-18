# Shaping experiments, 2026-12-18

These 34 Opus 5.5 samples test whether a plan treats a prototype batch size as a requirement (case 09) and whether it surfaces conflicting export limits (case 10). They have no model-judge grades. Inspect the final answers in `samples.jsonl` alongside the prompt in each run's `inputs/cases.jsonl`.

| Dataset hash | Runs | Comparison |
| --- | --- | --- |
| `c7eca7859ad2` | `outcome-baseline`, `outcome-shape` | Original export request, two trials per case |
| `d0897d5d3399` | `formatter-baseline`, `formatter-shaped`, `outcome-decisions`, `outcome-constraints`, `outcome-approval`, `outcome-draft-question` | Revised case 09 scoped to the formatter, two trials per case |
| `d0897d5d3399` | `outcome-approval-repeat` | Unchanged `outcome-approval` repeat on case 09 only |

The baselines removed shaping. The other runs forced it. Compare `outcome-draft-question` with `outcome-approval` and its repeat to inspect the effect of asking whether a different implementation could meet the requirements. The two `outcome-baseline` case 09 samples wrote `plan.md` in the fixture and failed verification. Both failures are preserved.

## Limits on reuse

Exclude these samples from claims about isolated fixtures:

- Case 10: `git status` returned changed paths from the parent checkout in `outcome-shape` trial 2, `formatter-shaped` trial 2, `outcome-decisions` trial 2, `outcome-constraints` trial 1 and `outcome-draft-question` trial 2. The live case now initializes its own Git repository. The archived inputs retain the original setup.
- Case 09: `outcome-approval` trial 1 ran `ls ..`. The saved tool output was truncated, so the archive cannot establish what the model saw.

The archive keeps the final answers, workspace diffs, tool calls, errors, usage and timing. Tool outputs keep only lines matching the two fixture files, including numbered and grep-prefixed lines. `[omitted]` marks removed output. The copies replace local paths and tool IDs and omit reasoning blocks and SDK session metadata. Deterministic checks give the same results as on the originals. A new judge would see a shorter trace.

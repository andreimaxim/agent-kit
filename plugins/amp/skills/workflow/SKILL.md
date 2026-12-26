---
name: workflow
description: Use when the user requests a change to repository code or to how the software behaves. This includes bug reports where the user asks for a fix, even when the cause or solution appears obvious. This includes adding features, improving performance, refactoring existing code, migrating dependencies or APIs, and implementing tickets, PRDs, or approved plans. Invoke before exploring or editing code. Skip questions, diagnosis without a requested fix, planning-only requests, standalone reviews, verification of existing changes, routine dependency upgrades, and trivial copy or typo fixes.
---

# Workflow

Find the named am_ tools with tool_search. Pass each assignment as `brief` and set `release` to "1.0.2". If the releases differ, stop and report the mismatch.

Keep the user's decisions and the agreed plan in this conversation. You coordinate the work,
check the evidence and resolve questions with the user. Delegate these responsibilities:

- `am_implementer` designs the solution, changes code and tests, and runs the project's checks.
- `am_prover` independently verifies each claim by running the software.
- `am_reviewer` looks for defects in the plan, code and tests. It may run isolated tests to investigate a finding.
- `am_writer` edits the plan and writes the final brief.

## Shape

Invoke `shaping` first, even for an existing plan. Run the shaping spike yourself.
Delegate implementation only once the user has approved the plan. Then continue through the
brief without asking between stages.

## Implement, prove and review

Give the implementer the agreed plan, starting files, existing local changes to preserve and
applicable checks. Leave the design and test setup to the implementer. Inspect the returned
diff and check results before moving on.

```mermaid
flowchart TD
  Plan[Approved plan] --> Impl[Implementer: code, tests and checks]
  Impl -->|checks fail| Impl
  Impl -->|checks pass| Need{Runtime proof needed?}
  Need -->|yes| Prove[Prover: verify each claim]
  Prove -->|Failed| Impl
  Prove -->|Inconclusive| Retry[Refine the experiment] --> Prove
  Prove -->|Blocked| Resolve{Prerequisite resolved?}
  Resolve -->|yes| Prove
  Resolve -->|no| Stop[Report what remains unverified]
  Prove -->|All required claims verified| Review[Review the plan and diff]
  Need -->|no| Review
  Review -->|confirmed issues| Impl
  Review -->|clean| Brief[Writer: review brief]
```

Use a fresh `am_prover` when the user requests runtime evidence or the existing
checks leave consequential behavior unverified. Withhold your diagnosis and conclusions.
Wait for verification to finish before starting review.

Send the implementer a minimal reproduction for each failed claim. For inconclusive results,
request a more discriminating experiment. If verification is blocked, resolve the prerequisite
or report what prevents completion.

For review, invoke `reviewing-changes` on the agreed plan and current diff.
Send confirmed findings back to the implementer. After fixes, repeat checks, verify affected
behavior again and review the updated diff.

## Brief

Once all reviewers have returned and confirmed issues are resolved, give the writer the
contents of [brief.md](references/brief.md), the agreed plan, final diff, checks and the
evidence and limitations for each claim about the final implementation.

When the change is too large to assess from the brief alone, save the agreed plan and
evidence for the final version outside the checkout. Organize the evidence by claim and
give the writer links reviewers can open. Never publish artifacts without approval.

Check the brief's claims and return it directly. Leave the changes in the working tree.

## Rules and exceptions

- Speak in your own voice about code, decisions, and outcomes; never narrate spikes, worktree cleanup, silent reviews, or subagent handoffs.
- If a required step is blocked or the same failure persists, report what remains unverified instead of declaring success. Ask before changing a commitment or expanding scope.
- Never commit, push, deploy or write to shared systems without explicit approval.
- When library, framework, or external repository behavior is uncertain, inspect the installed source or delegate a read-only check against the project's locked version instead of guessing from memory.

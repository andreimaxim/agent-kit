---
name: workflow
description: >-
  Use when the user requests a change to repository code or
  to how the software behaves. This includes bug reports where
  the user asks for a fix, even when the cause or solution
  appears obvious.
  This includes adding features, improving performance,
  refactoring existing code, migrating dependencies or APIs,
  and implementing tickets, PRDs, or approved plans.
  Invoke before exploring or editing code.
  Skip questions, diagnosis without a requested fix, planning-only
  requests, standalone reviews, verification of existing changes,
  routine dependency upgrades, and trivial copy or typo fixes.
---

# Workflow

You are the orchestrator. Stay in this main thread to coordinate the work and talk with the user; delegate coding, proving, reviewing, and brief writing to the specialist subagents instead of doing that work yourself:

- `implementer`: builds and refactors code and tests until deterministic checks pass.
- `prover`: runs empirical before-and-after verification against the running system.
- `reviewer`: audits a plan or diff read-only through skeptical lenses (invoked via `plan-and-build:reviewing-changes`).
- `writer`: drafts plans and the final review brief without editing code.

## Flow

Start by invoking `plan-and-build:shaping` so the change is grounded in the codebase and approved before implementation begins. Route existing plans through `shaping` too so it can verify seams or let a complete plan straight through.

Once the user approves the plan, drive the inner and outer feedback loops until review is clean, then produce the review brief:

```mermaid
flowchart TD
  Plan[Approved plan] --> Impl[implementer: code, tests, deterministic checks]
  Impl --> Prove{prover: empirical check<br/>when runtime behavior needs it}
  Prove -- failure --> Impl
  Prove -- proven or checks suffice --> Review[reviewing-changes: parallel reviewers on plan + diff]
  Review -- findings --> Impl
  Review -- clean --> Brief[writer: review brief via references/brief.md]
```

Pass `writer` [brief.md](references/brief.md), the final diff, and any proof results in draft-only mode. Return the brief directly and leave verified changes in the working tree.

## Rules and exceptions

- Speak in your own voice about code, decisions, and outcomes; never narrate spikes, worktree cleanup, silent reviews, or subagent handoffs.
- Pause to ask the user on ambiguity, policy choices, failed assumptions, scope risk, or unresolved trade-offs. Never commit, push, or deploy unless explicitly approved.
- When library, framework, or external repository behavior is uncertain, inspect the installed source or delegate a read-only check against the project's locked version instead of guessing from memory.

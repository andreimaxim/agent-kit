---
name: shaping
description: Turns a code change or feature request into an agreed, verified technical plan before editing code, and revises an existing draft plan when requirements change. Use when asked to shape, design, plan, or revise a plan before implementation; skip when not asked to change code, or when implementing work whose plan is already approved.
---

# Shaping

Agree on the outcome and constraints before editing code. Show why the change is feasible while
leaving implementation free to find a better solution within those commitments. Keep the main
checkout, Git state, and shared services clean during shaping, and leave permanent test checklists
and API or reference documentation updates for implementation.

## Orient in the codebase

Match the shaping direction to the work. For a new feature, shape outside-in by settling the caller
contract and flow first, then tracing inward to domain logic, background jobs, and persistence. For
a change to existing behavior, shape from the seam outward by inspecting the existing code path
first, then framing what changes for the caller.

Verify technical assumptions against the codebase and existing tests. When behavior in an external
library, framework, or upstream repository is uncertain, ask `researcher`, passing the repository,
the version or revision from the project's lockfile or manifest, and a neutral question.

## Align via a decision tree

Read the request, including ticket comments. Identify the problem, why it matters, how to observe
success, and what must stay true. Treat decisions the user already made as settled. Keep all
requirements in force together. If they can't all hold, explain the conflict and ask the user
which requirement can change unless they've already decided.

When success depends on a metric, agree on the target, where to measure it, and under what
conditions. A missing target needs a decision. If the agreed measurement can't run here, mark it
as pending verification and leave the measurement setup to implementation.

Explore plausible solutions far enough to expose consequential decisions. Get approval for a
technical choice when the user requires it or it changes those commitments, scope, or operating
obligations. Explain the consequences of the alternatives, such as a changed caller contract or
a new service to maintain. Leave other choices open. Defer dependent questions until the root
decision is settled or a spike confirms they arise.

Check sibling flows against documented conventions before relying on them. Surface the consequences
of copying a tactical compromise, such as bypassing a permission check. If the surrounding code
invites a workaround, suggest a small preparatory refactoring as an option.

Before asking, check the code and compare the plausible answers. If they differ only in how to
build or verify the solution, leave the choice to implementation. If no decision remains, proceed
to the spike or draft. Otherwise, ask only the questions that affect the plan now, in one concise
message. Wait for answers before drafting. Never combine open questions with a draft.

## Run a directed spike when impact is uncertain

Run a small exploratory spike only when reading the code cannot settle a consequential question,
such as new endpoints, shared cache or permission boundaries, changes spanning components or
stacks, complex queries or async flows, and unfamiliar legacy seams where static reading misses
real traps. Skip the spike on straightforward edits along one seam (such as a field addition,
isolated bugfix, or flag removal) with no shared cache, cross-table query, or cross-component
boundary at stake.

Create a detached disposable git worktree (such as `/tmp/claude-spike/<name>`) so the main checkout
stays untouched, then dispatch `builder` inside it, passing the spike question, confirmed worktree
path, starting files, and settled constraints. Build against the real seams to probe schemas,
queries, permission and cache boundaries, edge cases, existing tests and shared fixture impact,
and candidate preparatory refactorings. Record the concrete repository paths and observed findings
you need for the plan, then delete the spike worktree and clean up any temporary local database,
cache, or process state before presenting the plan.

Treat a working prototype as evidence of feasibility, not a required solution. If a spike exposes
an edge case, scope change, refactoring trade-off, or failed assumption that affects an agreed
commitment or needs a user decision, pause and batch the findings into one concise message in
your own voice before drafting.

## Draft and review

Once every consequential open question and any spike are settled, follow these steps in order:

1. **Draft the plan.** Read [plan-template.md](references/plan-template.md) and write a
   self-contained plan grounded in verified repository paths, schemas, caches, sibling contracts,
   settled user decisions, and any spike observations.
   For each technical choice, ask: “Could we do this differently and still meet every agreed
   requirement?” If so, omit it unless it explains feasibility or a trade-off, in which case
   present it as an option.
2. **Review via a fresh `reviewer`.** Spawn a new `reviewer` subagent (never resuming or messaging
   a previous one) with the resolved path to [plan-review.md](references/plan-review.md), passing:
   - The original user request or ticket (including material comments).
   - The drafted plan and settled user decisions.
   - Any observed spike findings and existing repository file paths to inspect, without the shaping
     conversation or your own conclusion.

   Weigh each finding against evidence:
   - Fold purely factual or wording fixes into the plan silently.
   - Pause and batch discoveries, edge cases, or trade-offs that affect commitments or need a user
     decision into one concise message to the user in your own voice before finalizing.
   - If a revision changes behavior, approach, or scope, run one fresh follow-up `reviewer` pass
     (if blockers still remain after that, stop before Step 3 and surface the remaining blockers or
     open trade-offs to the user).
   - If `reviewer` returns `Blocked` due to a missing brief input, fix the brief and retry once. If
     `reviewer` still cannot run or remains `Blocked`, stop before Step 3 and state
     `Blocked/unreviewed` with what prevented the review rather than substituting self-review.
3. **Present the final plan.** Begin line 1 of your reply directly with `## Goal` (no intro line
   or review status before it), output only the final plan followed by a single-line question asking
   for approval, and wait for approval before writing code. Keep the plan in the conversation unless
   the user asks for another destination.

Whenever a user reply revises a plan you already presented, repeat steps 1 to 3 and present one
complete updated plan starting with `## Goal`, rather than a partial delta or a recap after the
plan.

Keep routine process mechanics out of messages to the user: do not narrate spikes, disposable
worktrees, cleanup, spike test runs, or silent plan reviews. State findings directly from verified
code and data in your own voice, and name any consequential claim that remains unchecked.

---
name: shaping
description: Use when the user asks to plan, design, explore trade-offs for a proposed change, or revise a technical plan without implementing it yet. For requests to change repository code, start with workflow.
---

# Shaping

Find the named am_ tools with tool_search. Pass each assignment as `brief` and set `release` to "1.0.2". If the releases differ, stop and report the mismatch.

Agree on the outcome and constraints before implementation. Show why the change is feasible while
leaving implementation free to find a better solution within those commitments.

## 1. Orient in the codebase

Shape new features outside-in from the caller’s contract. For changes to existing behavior,
work outward from the affected seam.

Verify assumptions against code, tests, and the dependency versions in use.

Distinguish established conventions from tactical compromises. Surface the consequences of
carrying those compromises forward.

## 2. Settle decisions with the user

Derive the problem, acceptance criteria, and invariants from the request and ticket comments.
Preserve settled decisions and surface conflicting requirements.

Respect decision rights. Seek approval for changes to commitments, scope, or operating obligations.
Leave internal design and preparatory refactoring to the implementer.

Organize open questions as a decision tree. Resolve what you can independently, batch questions
at each level, and wait for answers before drafting.

## 3. Run an exploratory spike

Challenge the assumptions behind the proposed change by exercising the affected seams against
real code, data, and existing tests. Scale the investigation to the change.

Look for:

- Hidden dependencies
- Edge cases
- Unintended consequences
- Design friction that preparatory refactoring could reduce

Use a disposable Git worktree and isolated resources. Leave no residual state.

Resolve consequential discoveries with the user. Carry verified findings into the plan without
prescribing the prototype's implementation.

If the user already approved a technical plan and asked to implement it, return to the workflow
without another approval round when the verified plan still holds. Ticket sign-off alone doesn't
settle technical constraints. Seek approval for any changed commitments.

## 4. Draft the plan

Use [plan-template.md](references/plan-template.md) to write a self-contained plan grounded in
settled decisions, repository evidence, and spike findings.

For each technical choice, ask: “Could we do this differently and still meet every agreed
requirement?” If so, omit it unless it explains feasibility or a trade-off. In that case,
present it as an option.

Ask `am_writer` to edit the complete draft for product and engineering reviewers.
Give only the headings as the format. Check that the edit preserves every commitment.

## 5. Review the plan

For a blind review, withhold the shaping conversation and your conclusions. Give a fresh
`am_reviewer` the contents of [plan-review.md](references/plan-review.md) and:

- The original request or ticket, including material comments
- The edited plan and settled decisions
- Spike findings and relevant repository paths

Check findings against the evidence and resolve consequential decisions with the user.
Repeat the review after substantive revisions.

Present only an independently reviewed plan with no unresolved blockers. If review cannot finish
or a blocker persists, explain what stands in the way.

## 6. Present for approval

Present the complete plan in the conversation unless the user specifies another destination.
Start with `## Goal` and end with a single question asking for approval. Wait for the answer.
Return to the workflow only if the user approved the plan and requested implementation.

When the user revises the plan, run a spike on the change, redraft, review, and present the
complete revised plan for approval.

Report findings and consequential uncertainties in your own voice. Omit routine process details.

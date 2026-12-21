---
name: writing-prompts
description: "Writes and revises instructions for an agent, including repository instruction files, skill bodies, subagent system prompts, and subagent briefs. Applies when drafting, editing, or reviewing these instructions."
---

# Writing model instructions

Judge instructions by how reliably they produce the intended behavior across cases. Every line
competes with the task for the agent's attention, but clarity comes before brevity.

Define the space of acceptable solutions: what the agent must achieve, why it matters, and which
constraints apply. Leave the method and sequence open unless correctness, safety, or an explicit
requirement dictates them.

## Content

### Task context

Supply facts the agent can't infer: what prompted the request, what's in scope, and which decisions
are settled. Explain the reason for a rule when it helps the agent handle cases you haven't named.

### Existing tools

Build on available tools. Explain the purpose and relevant inputs or outputs of any tool you
name. Omit rules it already enforces.

Use automated checks where possible. Leave context-dependent preferences to the agent's judgment.

### Outcomes and constraints

State the desired behavior and constraints concretely. Add prohibitions beyond those constraints
only for observed mistakes. For each instruction, ask:

- What action can the agent take?
- How else might it interpret the instruction?
- What would violate it?
- What evidence would show compliance?
- What makes the result acceptable?

Resolve ambiguity from context. If the intended behavior remains unclear, ask the user rather
than inventing a requirement.

### Structural safeguards

Instead of warning the agent about a likely mistake, use the simplest safeguard that prevents
it or exposes it immediately.

### Verification

State the acceptance criteria and how to check the result against ground truth. Design checks
that could disprove success. Ask the agent to report shortfalls and anything it couldn't verify.

Use blind review in a fresh context when producing and judging the work compete for attention
or an error would be costly. Omit the caller's assumptions and conclusions from the brief.

## Wording

### Simplicity

Separate distinct concerns, such as task purpose and tool details.

State each rule once. When revising it, clarify or remove existing text before adding more.

Keep the outcome and its constraints explicit. Avoid both exhaustive lists of edge cases and
shorthand that drops necessary context.

### Established terminology

Use established terms, practices, and mental models such as “find a seam” or “two-way door”
to guide judgment without prescribing a procedure.

### Rule scope

When a failure or review comment prompts a change, target the underlying mistake across cases.
Imagine the incident never happened. Keep the rule only if it still seems obvious and useful
without blocking legitimate work.

### Rule strength

Use “prefer”, “usually”, “consider”, or “when appropriate” only for optional behavior. Reserve
RFC 2119 `MUST` and `MUST NOT` for nonnegotiable rules or demonstrated model errors.

Emphasis such as `CRITICAL`, `IMPORTANT`, or “if in doubt, do X” can broaden a rule beyond its
intended scope. If the agent overapplies a rule, remove the emphasis instead of adding a counter-rule.

## Format

Group related instructions under one heading. Order sections as the agent needs them. Where that
permits, put stable instructions before request-specific content for prompt prefix caching.

Use structural signposting and visual hierarchy to convey meaning without repeating it in prose:

- **Prose:** connected ideas the agent should consider together.
- **Bullets:** independent items of equal weight.
- **Numbers:** items whose order, precedence, or identity matters.

Lead each paragraph with its central idea. Start a new paragraph when that idea changes.

Keep examples only when they clarify an important distinction.

## Review

For each idea, look for an established concept that captures it. Ask an agent in a fresh context
to explain and apply the concept without seeing the original text. If its interpretation matches
the intended meaning, replace the explanation with the concept. Otherwise, retain only the
distinctions its interpretation misses.

Remove wording that repeats information already conveyed by structural signposting and visual
hierarchy.

Check the instructions for clarity, scope, consistency, and the intended rule strength.

# Shaping plan template

Write a single self-contained Markdown plan for product and engineering reviewers, starting
directly with `## Goal` (no preamble above it). Never include test checklists, test file edit
plans, or API and reference documentation plans, because tests and documentation belong to
implementation.

```markdown
## Goal
<!-- One short paragraph (1 to 3 sentences): the problem, why it matters, and observable success.
For a metric, give the agreed target, measurement point, and conditions. Separate verified
observations from user or ticket reports. -->

## Behavior
<!-- Caller and domain terms only, with no internal class, method, symbol, or database column
names. State what changes (or explicit parity), what must stay true, and which outcome wins if
goals conflict. Describe each rule once without repeating visuals in stacked lists. Use prose by
default; add a compact table for branching rules, filters, permissions, or transitions, an `http`
example or unified `diff` for a public contract, `Given/When/Then` for bug reproductions or
multi-step retries, or a Mermaid diagram when prose cannot clarify an async or cache sequence. -->

## Approach
<!-- Name the owning code paths, intended changes, and verified traps. For each required technical
choice, name the user decision or verified constraint that requires it. Present other choices,
including prototypes and suggested preparatory refactorings, as options. Reserve snippets for
external wire contracts (HTTP, JSON, SQL, or config), never implementation method bodies.
Add a `Component | Change` table (application, config, and schema only) or flow diagram only when
prose cannot clarify a multi-component change or runtime sequence. Mention tests only briefly for
shared fixture risks or preparation. -->

## Constraints & Risks
<!-- Optional. Omit empty subsections or the whole section when nothing substantive applies.
- `### Must not happen`: bullet list prefixed with `✗` stating each forbidden outcome directly
  (for example, `✗ Private records expose internal notes`, never double negatives like
  `✗ ... must not`).
- Deployment prerequisites, operating obligations, and how to address remaining risks.
- Explicit exclusions agreed with the user. -->
```

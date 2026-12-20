---
name: naming-things
description: Chooses, reviews, and fixes names, titles, and labels for code, docs, and domain concepts, and identifies what kind of problem the user is dealing with in established domain terms. Use when asked what to call something, what a concept or pattern is called, to rename a symbol, field, or API across code, to review names or titles, to identify or reframe what kind of problem is happening before designing a fix, or when an unclear name hides a modeling problem.
---

# Naming things

Choose names that tell the next reader what a thing means, how it behaves, and which constraints apply.
A misleading name spreads the same misunderstanding as people reuse it in code and discussion.

## Establish the meaning

Ground the name in actual behavior. Check definitions, callers, contracts, tests, stored records,
or the user's concrete description. Consider domain meaning, lifecycle, units, errors, and who will
read the name where it appears, from a local variable to a public API or UI label.

Avoid anchoring on the existing name, summary, or user's framing. Watch for the XY problem.
When a definition and its callers disagree, investigate before trusting either.

Inspect relevant workspace files before claiming anything is present or absent. If tracing callers,
sibling conventions, or wire contracts is too large a job to do directly, consider asking a read-only
codebase search subagent for excerpts and file locations.

## Check the model

Difficulty naming something can signal a modeling conflict. Explain the conflict plainly without
hiding it behind a new name or prescribing a redesign.

- **Split meanings:** `documentDate` means upload time in one path and printed date in another.
- **Overloaded state:** one `status` mixes independent dimensions such as payment and shipping.
- **Ambiguous absence:** one empty value conflates distinct states, such as no override and a parse
  failure, or nested optionals express the same absence twice.
- **Bundled responsibilities:** if a class or function combines independent mechanisms with distinct
  purposes or failure modes, name each rather than inventing an umbrella label. A workflow that
  coordinates collaborators toward one outcome can still be a single concept.

## Choose the name

### Established terms and local vocabulary

Look for a precise term of art across systems, theory, design, and neighboring fields before
coining a term or echoing an imprecise label.

Use ubiquitous language within each bounded context. Follow the codebase's vocabulary when it fits;
challenge a misleading convention even if the codebase uses it consistently.

Read sibling names as a set. Make their relationships clear and distinguish facts, units, and
semantics even when values coincide: event time vs. storage time, duration vs. instant, date vs.
timestamp.

### Scope and purpose

Keep a unit or purpose specific to one caller in that caller's local variable. Name a shared
function or type for what it does across callers. Keep domain terms for domain-specific behavior.
Replace needless wrappers with language or library idioms.

### New names and metaphors

When neither an established term nor local vocabulary fits, check whether flags or procedural steps
hide a domain concept such as a `Lease` or an `Itinerary`. Derive a concrete noun from the behavior,
lifecycle, and verbs. Avoid vague fallbacks like `Manager`, `Service`, `Handler`, `Helper`, or `Processor`.

Use a metaphor only if it clarifies the behavior and suggests verbs and invariants. Keep it local
to one mechanism or lifecycle. Test where it breaks: a `Ledger` suggests append-only entries and
reversals. Prefer literal words if the code violates an implied invariant. Skip puns and obscure
references.

## Match the response to the request

Advice and exploration don't authorize file edits.

Explain each term plainly in context. Skip decorative jargon, redundant synonyms, and unrequested
citations. Never invent links.

### Name a concept or evaluate a label

- **Symbol, title, or label:** Lead with any modeling conflict or unresolved ambiguity. Offer
  alternatives only while the meaning is open. Once clear, give one recommendation grounded in
  evidence: keep the name, rename it, challenge the convention, or replace the wrapper with an idiom.
- **Concept or pattern:** Lead with the closest term. If broader or neighboring terms also apply,
  distinguish each in one line and say where any cross-field analogy breaks.

Stop at the answer and the main open distinction. Save failure-mode lists and design checklists
for follow-up.

### Explore a concept or reframe a problem

Compare plausible problem classes and what distinguishes them. On the first turn, raise unmentioned
failure modes only when diagnosing or reframing a problem and only if they change the diagnosis.
Save fixes and implementation plans for follow-up.

While trade-offs remain open, go deeper on follow-up and end each exploratory turn with the main
open question. Once settled, restate the concept or problem using only the terms that apply.

### Perform a requested rename

Keep the rename refactoring separate from behavior changes and migrations. Trace static and dynamic
references and wire contracts, including strings, schemas, serialized fields, routes, configuration,
and docs. Run the repository's checks. Report any contracts retained for compatibility or left
unverified.

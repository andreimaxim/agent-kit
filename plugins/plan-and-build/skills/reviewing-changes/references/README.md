# Authoring review profiles

Use this guide when writing or revising a review profile under `references/` for `plan-and-build:reviewing-changes`. Each profile is dispatched in parallel to a fresh, blind `plan-and-build:reviewer` subagent.

## Prerequisites

Read these files before drafting or editing a profile:

- [`../../../agents/reviewer.md`](../../../agents/reviewer.md) for the shared review mechanics you must not repeat (read-only rules, diff pinning, reading callers and library versions, counterexample tracing, evidence standards, and report structure).
- [`../SKILL.md`](../SKILL.md) for how profiles are dispatched blindly in parallel and how findings are triaged.
- [`../../../../write-for-models/skills/writing-prompts/SKILL.md`](../../../../write-for-models/skills/writing-prompts/SKILL.md) for instruction structure, rule strength, and fresh-context concept checks.
- [`../../../../write-for-people/skills/plain-writing/SKILL.md`](../../../../write-for-people/skills/plain-writing/SKILL.md) for prose clarity (one idea per paragraph, straight quotes, no em dashes, no colons joining prose clauses, no demonstratives in opening sentences, no decorative bold).
- The existing sibling profiles in this directory so new criteria stay non-overlapping.

## Polishing process

1. Start from the core counterfactual for the angle and draft the smallest profile that states only domain criteria. Leave inspection steps, evidence bars, and report sections to `agents/reviewer.md`.
2. Use direct imperatives rather than questions so every profile shares one reviewer voice.
3. Put one idea in each paragraph with the topic sentence first. Use bullets for independent checks of equal weight, and avoid comma-separated laundry lists inside bullets.
4. Prefer verified established terms of art over enumerating concrete code mechanisms. When introducing a term of art (such as "confused deputy paths", "test-induced design damage", or "delocalized plans"), test the bare term in a clean context on the target reviewer model without your explanation. Keep the exact term that retrieves the right literature rather than a near-synonym, and add only the distinctions or trade-off guards the clean-context check misses.
5. Add an explicit restraint against low-value churn (or build the reporting bar directly into the recommendation rule) without blocking real defects.
6. Run an independent skeptical review of the draft on another strong model, supplying `agents/reviewer.md`, the sibling profiles, and this guide so it checks both domain blind spots and cross-profile boundaries.
7. Vary one thing at a time during revisions, preserving settled principles unless concrete evidence justifies dropping them.

## Worked examples (play-by-play)

### 1. `design.md`

Initial brief (split from `Design and readability` in `622f6d0`):

```markdown
Where could a simpler design spare callers repeated decisions or coordination while preserving
agreed contracts? Favor less accidental complexity across the operation and its callers, even
if that takes a larger diff.
```

How feedback shaped it:

- Added two core lenses: Parnas's 1972 KWIC information-hiding thought experiment and DHH's "test-induced design damage".
- Changed "Favor" to "Push in favor of" to match a reviewer's active stance rather than a builder's.
- Turned the boundary questions into bullets and added Parnas's "what the interface reveals or guarantees beyond what callers need" check after an independent KWIC review.
- Dropped "or never varies across production and tests" from the test-isolation check because a single-implementation module can still hide a real decision.
- Rewrote the KWIC thought experiment so it tests every difficult or changeable decision without sounding like past-tense diff changes or echoing "had to change" / "would have to change".
- Replaced ambiguous "production cost" (sounds like runtime cost) and enumerated examples ("injected dependencies, interfaces, and thin layers") with the verified term "test-induced design damage" plus the thought experiment and trade-off guard.
- Dropped a trailing conventions line because automated linters and `agents/reviewer.md`'s `Standards` section already cover it.

Final `design.md`:

```markdown
# Design review

Push in favor of less accidental complexity across the operation and its callers while preserving
agreed contracts, even if a simpler design takes a larger diff.

Check whether each design decision that is difficult or likely to change has a single owner.
For each decision, suppose it changes later, and trace which parts you would have to edit
together across separate steps or callers, even when their code looks different.

For each boundary, check:

- What decision the boundary hides.
- What the boundary's interface reveals or guarantees beyond what callers need.
- What callers would have to know or coordinate if the boundary were removed.

Check for test-induced design damage. Ask whether the production code would keep the same
structure if the tests didn't exist, and flag a test-driven choice only when you can name the
design complexity it adds and a simpler alternative that another test could still protect.
```

### 2. `correctness.md`

Initial brief (split from `Correctness and security` in `622f6d0`):

```markdown
Which inputs, callers, or permissions expose a regression, security issue, or missed requirement?
What happens on failure, retry, or concurrent access? Does the change address the root cause?
```

How feedback shaped it:

- Split security into its own parallel profile.
- Cut redundant double-asking and nested comma-separated lists inside bullets, switched questions to direct imperatives, and separated missed requirements from regressions.
- Replaced tracing instructions already owned by `agents/reviewer.md` with an anchor on the requested behavior and the existing contracts to preserve.
- Dropped "on the changed path" so unimplemented requirements on untouched paths stay in scope, and added observable side effects and state transitions on normal success.
- Replaced "mask a symptom" with a conditional bug-fix containment check so deliberately scoped containment fixes aren't falsely flagged.

Final `correctness.md`:

```markdown
# Correctness review

Check the change against the requested behavior and the existing contracts it must preserve.
Look for:

- Missed requirements, including behavior the change leaves unimplemented.
- Incorrect results, side effects, or state transitions.
- Regressions in unchanged callers or other readers of shared state.
- Hidden failures or inconsistent state under error paths, retries, or concurrency.

For a bug fix, check whether the same defect can still occur within the agreed scope.
```

### 3. `security.md`

Initial draft (split out from `Correctness and security`):

```markdown
What can an unauthenticated, lower-privileged, or delegated caller supply to make privileged
code read, modify, or expose data beyond the caller's own authority? Trace authentication and
authorization checks all the way to the underlying lookup or state change, keeping the
authenticated principal distinct from any delegated principal.

Trace untrusted values and permission-gated data across every trust boundary into queries,
commands, caches, logs, errors, and outbound calls. Check failure, retry, and concurrency
paths where a caller could bypass an access check or repeat a protected action.
```

How feedback shaped it:

- Cut the six-item sink list and switched to direct imperatives with bullets.
- Verified "confused deputy paths" in a clean context on Opus 5.5 (medium) and dropped the redundant inline explanation.
- Removed web-specific terms ("entry point", "permission-gated", "responses", "caches") so the profile fits backend services, web frontends, desktop apps, CLIs, and libraries.
- Separated sideways data disclosure from authorization checks, broadened the opening beyond crossed trust boundaries (to cover weakened defaults), made integrity and availability explicit, replaced "at the boundary or sink" with "appropriate to its use", and moved errors, retries, and concurrency to a closing cross-check across all guarantees.

Final `security.md`:

```markdown
# Security review

Check whether the change preserves the intended security guarantees. At each affected trust
boundary, consider who controls the data and whose authority the code exercises. Look for:

- Authentication, authorization, or privilege-boundary flaws, including confused deputy paths.
- Untrusted input reaching a sensitive sink without handling appropriate to its use.
- Unintended disclosure or modification of protected data in outputs, storage, or shared state.
- Resource consumption that violates the intended availability guarantees.

Check that the intended security guarantees also hold on errors, retries, and concurrent
access.
```

### 4. `readability.md`

Initial brief (split from `Design and readability` in `622f6d0`):

```markdown
At the formatted call site, can a reader tell who does what to whom? Do related statements read
like a paragraph? Show where names or packed statements obscure intent, order, or side effects.

Check documented conventions. Suggest idiomatic fixes the formatter and linter will preserve.
Leave clear one-liners and personal preferences alone.
```

How feedback shaped it:

- Dropped conventions, "formatted", "existing contracts" (so reviewers can still flag confusing internal parameter names or signatures), and "survive the formatter and linter" (deterministic checks enforce those).
- Split multi-idea paragraphs into four research-backed bullets after clean-context checks on Opus 5.5 (medium) proved exact published terms ("misleading beacons", "atoms of confusion", "delocalized plans", "implicit state and hidden invariants") triggered sharper retrieval than near-synonyms ("delocalized logic" drifted into `design.md`), and bolded the lead-in concepts for structural signposting.
- Dropped a redundant closing sentence and added an explicit churn guard.

Final `readability.md`:

```markdown
# Readability review

Read the code as a developer familiar with the language and the repository's idioms. Look for:

- **Misleading beacons**, where a name, comment, type, or familiar idiom leads a skimming reader
  to predict behavior the code doesn't have.
- **Atoms of confusion**, where compact expressions, precedence, or calls obscure who does what
  to whom, execution order, or side effects.
- **Delocalized plans**, where pieces of one goal are spread apart so a reader must hunt for a
  distant, unmarked partner piece to trace conditions, values, or cleanup.
- **Implicit state and hidden invariants**, where a reader must reconstruct valid states,
  combinations, or call order that the code leaves unstated.

Suggest idiomatic fixes that keep behavior intact. Skip personal preferences, clear one-liners,
and rewrites that add churn without fixing a likely misreading.
```

### 5. `testing.md`

Initial brief (split from `Test effectiveness` in `622f6d0`):

```markdown
Which plausible defect or violation of an agreed invariant would leave the tests green, and what
case or assertion would catch it?

If a different implementation preserved the agreed contract, which tests would fail because they
depend on internal structure, mocks, or call order? Name the behavior-preserving change the
tests would block while keeping assertions for required side effects and operational constraints.
```

How feedback shaped it:

- Replaced the two questions with a direct imperative opener covering intended behavior (catching stale expectations), regression protection, and behavior-preserving refactors, matching the sibling profiles and folding `Look for:` inline.
- Dropped a defensive gate requiring the reviewer to prove a specific refactor before flagging a change-detector test because tests exist to enable refactoring.
- Verified all four bold lead-in terms ("gaps in protection against regressions", "weak or tautological test oracles", "change-detector tests", and "erratic tests" vs "flaky tests") in clean Opus 5.5 (medium) contexts, kept `Erratic tests` (which retrieved Meszaros's *xUnit Test Patterns* taxonomy) with `unrepeatable and lonely tests` named explicitly, and kept all `where` clauses outcome-only so listed mechanisms wouldn't anchor or narrow retrieval.
- Defined `Change-detector tests` by effect (a change in implementation alone breaks a test even when observable behavior, required side effects, and operational constraints stay the same) so tests asserting both observable behavior and incidental internals stay in scope.
- Tightened the bug-fix counterfactual so setup breakage from a newly added helper doesn't masquerade as reproducing the original defect.
- Kept `reviewer` strictly read-only because `implementer` already runs checks and `prover` handles runtime reproduction.

Final `testing.md`:

```markdown
# Testing review

Check whether the tests pass for the intended behavior, fail on regressions, and stay green across
behavior-preserving refactors. Look for:

- **Gaps in protection against regressions**, where a plausible defect or violated invariant would
  leave the tests green.
- **Weak or tautological test oracles**, where a test runs the code yet passes on broken behavior.
- **Change-detector tests**, where a change in implementation alone can break a test even when
  observable behavior, required side effects, and operational constraints stay the same.
- **Erratic tests**, where outcomes vary across runs or depend on test order, including
  unrepeatable and lonely tests.

For a bug fix, check whether a test reproduces the original defect and would fail on the buggy
behavior.

Skip stylistic preferences, redundant tests for invariants already enforced by types or another
test layer, and trivial or speculative cases whose maintenance cost outweighs their protection.
```

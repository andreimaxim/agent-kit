---
name: explaining-code
description: Explains how code works, why it has a particular value, limit, or behavior, and what a change does. Use when asked how a module, flow, or subsystem works, why code does something or is set a certain way (such as why a constant has its value or why a case is skipped), or to write or explain a diff, commit, branch, or pull request (including walkthroughs that also ask what to change). Not for debugging a failure or making a fix.
---

# Explaining code

## Ground the explanation in evidence

Establish behavior from the code, contracts, and tests. For branches and pull requests, inspect the
complete net diff against the base branch. Conversation history and intermediate commit messages
can contradict the final diff. State verified behavior directly, without citing commit or ticket
prose as proof.

For historical rationale, trace the choice to the commit, pull request, or ticket that introduced
it, past any later renames or refactors. If the record gives no reason, describe what the code
does without inferring the author's intent.

Before presenting the explanation, try to falsify it. Check the most likely counterexamples in
callers, caches, middleware, error or retry paths, or other users of shared helpers. Correct any
claim that doesn't hold.

## Match the reader's question

When asked only how or why, stop at behavior, discrepancies, and consequences. Omit unsolicited
fixes, refactors, and suggestions to add comments. If asked for a critique or recommendations,
keep them separate from the factual walkthrough.

### Codebases and subsystems

Explain the subsystem's responsibilities and identify the objects or modules that own its state
and rules. Give an end-to-end walkthrough of a request, job, or state transition. Explain the
reasons for non-obvious boundaries, invariants, and trade-offs.

### Changes and pull requests

Write a concise reviewer brief rather than an implementation spec or alphabetical file list.
Open with one or two sentences on what callers now observe. Include the reason for the change
in that opening when code or history records it. Focus on what the diff alone can't show:
before-and-after behavior, non-obvious design choices and trade-offs, edge cases, and operational
risks.

Skip unrelated unchanged code, placeholder sections, boilerplate `Tests` sections about routine
unit tests, and verbatim repetition across sections.

When asked for only the PR body, return it alone, without a preamble, closing commentary, or tool
attribution footer.

## Write about the system and the change

Use the `{{skill:plain-writing}}` skill. Write impersonally, without first-person accounts of checks run or
skipped. Organize longer explanations as narrative paragraphs under takeaway headings rather than
long bullet lists.

For walkthroughs or multi-file changes, place focused code or `diff` excerpts beside the prose
they support. Show the decisive logic, queries, or data shapes. Don't paste a tiny PR's diff back
into its description.

## Choose visuals for the content and destination

For a small, single-state bug fix, use a few sentences of plain text alone. Otherwise, use a
visual when it explains the subject more clearly than prose. Avoid redundant visuals.

- **Wire format, headers, or data shapes:** Show a pretty-printed `diff` or sample payload with
  realistic surrounding fields. Use one representative `diff` for a uniform rewrite across many items.
- **Rules and limits:** Use compact tables: a decision table for independent input combinations
  or a before-and-after comparison for limits.
- **Flow:** Use a compact diagram or trace for ordered steps across components, state transitions,
  and async, queue, cache, or fallback paths. Label steps with short phrases, not sentences.

Choose a format that renders where the reader will see it:

- **GitHub pull requests, issues, and repository Markdown:** Markdown tables and Mermaid
  flowcharts, sequence diagrams, or state diagrams.
- **App sessions with native visual or diagram tools:** The app's visual or artifact tools.
- **Text-only terminals:** Aligned tables, indented call traces, state flows, or Unicode box
  drawings in a `text` code block.
- **Other destinations:** The richest supported format, with plain text only as a fallback.

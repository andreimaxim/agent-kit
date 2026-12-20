---
name: reviewing-changes
description: Reviews code changes with parallel skeptical reviewer perspectives for regressions, security, design, tests, and conventions. Use when asked to review a branch, diff, commit, pull request, or revised implementation without editing code.
---

# Reviewing changes

## 1. Define the scope

Resolve the base and candidate. Compare local changes, including staged, unstaged, and relevant
untracked files, against `HEAD`. Review a branch from its merge base with the target branch.

## 2. Run independent reviews

Launch one fresh `plan-and-build:reviewer` per brief below in parallel. Give each the same base,
candidate, and affected paths. Include the original request, agreed plan, and constraints when available.

Keep reviews blind. Withhold implementation history, proof results, test verdicts, and your
conclusions.

### Correctness and security

Which inputs, callers, or permissions expose a regression, security issue, or missed requirement?
What happens on failure, retry, or concurrent access? Does the change address the root cause?

### Design and readability

Where could a simpler design spare callers repeated decisions or coordination while preserving
agreed contracts? Favor less accidental complexity across the operation and its callers, even
if that takes a larger diff.

At the formatted call site, can a reader tell who does what to whom? Do related statements read
like a paragraph? Show where names or packed statements obscure intent, order, or side effects.

Check documented conventions. Suggest idiomatic fixes the formatter and linter will preserve.
Leave clear one-liners and personal preferences alone.

### Test effectiveness

Which plausible defect or violation of an agreed invariant would leave the tests green?
What case or assertion would catch it?

## 3. Triage findings

Verify findings against the code. Group confirmed issues by root cause and separate blockers
from follow-ups. Report the trigger, location, and focused fix for each. Flag incomplete reviews.

Leave files untouched. Return findings to the workflow or, for a standalone review, to the user.

---
name: reviewing-changes
description: Reviews code changes with parallel skeptical reviewer perspectives for regressions, security, design, readability, and testing. Use when asked to review a branch, diff, commit, pull request, or revised implementation without editing code.
---

# Reviewing changes

## 1. Define the scope

Resolve the base and candidate. Compare local changes, including staged, unstaged, and relevant
untracked files, against `HEAD`. Review a branch from its merge base with the target branch.

## 2. Run independent reviews

Prepare a separate brief for each review profile:

- [correctness.md](references/correctness.md)
- [security.md](references/security.md)
- [design.md](references/design.md)
- [readability.md](references/readability.md)
- [testing.md](references/testing.md)

Include the contents of that profile, the same base, candidate and affected paths, and the original request, agreed plan and constraints when available.

Keep reviews blind. Withhold implementation history, proof results, test verdicts, and your
conclusions.

Call `mcp__agent-kit__review_changes` once with a `briefs` object keyed by correctness, design, readability, security, testing. Match the returned agent IDs to their final reports. A start is not a completed review. Report any missing or denied review.

## 3. Triage findings

Verify findings against the code. Group confirmed issues by root cause and separate blockers
from follow-ups. Report the trigger, location, and focused fix for each. Flag incomplete reviews.

Leave files untouched. Return findings to the workflow or, for a standalone review, to the user.

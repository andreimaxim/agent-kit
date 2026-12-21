---
name: proving-changes
description: Verifies an existing change by running the software under realistic conditions. Use when asked to prove a fix works, check for regressions at runtime, test a change end to end, or show a demo or before-and-after measurements.
---

# Proving changes

Find the named am_ tools with tool_search. Pass each assignment as `brief` and set `release` to "1.0.0". If the releases differ, stop and report the mismatch.

Give the user enough evidence to judge whether a change works as expected without reading the code.

## 1. Delegate verification

Establish what the user wants verified. Delegate to a fresh `am_prover`,
withholding your diagnosis and conclusions.

## 2. Resolve gaps

Check that the verdicts address the user's question and cover the agreed behavior and invariants.

Request further experiments when the evidence is inconclusive. Resolve missing context or
permissions with the user when necessary.

## 3. Present the evidence

Lead with what the user can conclude, under which conditions and with what limitations.

Show the decisive observations against the expected behavior. Use the simplest
representation that makes the result apparent.

Keep simple results inline. For substantial evidence, link a self-contained report
organized by claim, with supporting artifacts and reproduction instructions.

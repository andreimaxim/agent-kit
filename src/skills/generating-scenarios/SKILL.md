---
name: generating-scenarios
description: Generates diverse scenarios and realistic user requests for evals. Use when preparing inputs for synthetic traces, creating an eval dataset or extending its coverage.
---

# Scenario generation

Generate realistic eval scenarios that exercise different aspects of the system's behavior.
If several targets fit, ask the user which to evaluate.

After each numbered step, present the results and wait for the user's feedback.
Stop before running or grading the eval.

## 1. Propose sampling dimensions

Use your domain knowledge and the project context to propose three sampling dimensions.
Choose characteristics that can change what the system should do. Explain each with two examples.

## 2. Generate scenario tuples

Delegate value selection and tuple generation to a fresh subagent.

> Generate 20 distinct random tuples for [use case].
>
> Dimensions:
> - [name]: [what varies], e.g. [illustrative values]
> - ...
>
> Choose realistic values. The examples are illustrative, not exhaustive.
> Vary every dimension across the set. Return only the tuples, one per line,
> with one value per dimension in the order listed.

Review the batch. Reject near-duplicates and any tuples that are unrealistic or inconsistent
with the intended scenario.

If fewer than 20 remain, tell the same subagent which tuples you kept and why you rejected
the rest. Ask for exactly enough replacements to reach 20. Review them alongside the retained
tuples using the same criteria. Repeat until you have 20 accepted tuples.

## 3. Write user requests

Use a fresh subagent for each approved tuple. Describe each value from the user's perspective.

> Use case: [use case]
>
> [dimension]: [what the user knows or believes]
> ...
>
> Write one realistic request a user in this situation might send.
> Preserve any ambiguity or mistaken assumptions.
>
> Example: "[real or handwritten request, if available]"
>
> Return only the request.

Review the requests as a batch. Regenerate any that sound unnatural, miss the tuple's intent,
or reveal the answer.

- If two requests share a distinctive phrase, regenerate one of them.
- If most requests show little variation along a dimension, show the user examples and
  suggest adding or revising sampling dimensions.

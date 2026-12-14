---
name: generating-scenarios
description: Generates diverse scenarios and realistic user requests for evals. Use when preparing inputs for synthetic traces, creating an eval dataset or extending its coverage.
---

# Scenario generation

Generate realistic eval scenarios that exercise different aspects of the system's behavior.
If several targets fit the request, ask the user which one to evaluate.

1. Define the sampling dimensions.
2. Generate tuples from those dimensions.
3. Write one user request for each tuple.

After each step, present the results and wait for the user's feedback before proceeding.
Stop before execution or grading.

## Sampling dimensions

A sampling dimension is a characteristic of a situation that can change what the system should
do. Propose three dimensions based on your domain knowledge and the project context. Explain
each with a couple of examples.

## Tuples

A tuple describes one scenario by combining one value from each dimension. Delegate value
selection and tuple generation to a fresh subagent. When extending an eval, include gaps in the
existing coverage in the brief.

```text
Generate 20 random tuples of (<dimensions>) for <use case>.

Dimensions:
- <name>: <what varies>, for example <illustrative values>.
...

Choose realistic values. The examples illustrate the dimensions without
limiting your choices. Vary every dimension and avoid duplicate
combinations. Return only the tuples, one per line, with one value per
dimension in the order shown above.
```

Review the tuples together. Discard any that are unrealistic, inconsistent with the intended
scenario or too similar to one another.

If you have fewer than 20 tuples, tell the same subagent which ones you kept and why you
rejected the others. Ask it to generate only as many as you need to reach 20. Check the
replacements against the same criteria and the tuples you kept. Repeat until you have 20
accepted tuples.

## User requests

A request expresses the scenario from the user's perspective. Use a fresh subagent for each
approved tuple. Describe each value as the user understands it.

```text
We're generating synthetic user requests for <use case>.

Given:
<dimension>: <what the user knows or believes>
...

Write one realistic request a user in this situation might send.
Preserve any ambiguity or mistaken assumptions.

Example: "<real or handwritten request, if available>"

Return only the request.
```

Review the requests together. Discard and regenerate any that sound unnatural, miss the
tuple's intent or give away the answer.

Distinguish between two kinds of repetition:

- Individual repetition: if two requests share a distinctive phrase, regenerate one of them.
- Systematic repetition: if most requests lack variety along a particular dimension, show
  the user examples and suggest adding or revising sampling dimensions.

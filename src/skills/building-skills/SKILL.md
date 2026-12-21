---
name: building-skills
description: "Defines, validates, and evaluates reusable skills, including their scope, activation conditions, SKILL.md structure, and references. Applies when creating a skill, revising its scope or organization, turning an established practice into a skill, or evaluating skill activation and behavior."
---

# Building skills

A skill gives an agent a reusable capability that it can load when a task calls for it. When
revising a skill, preserve its intended behavior and constraints.

## Name and description

Name the skill after the capability it provides. Prefer a gerund, as in `shaping` or
`explaining-code`.

The agent decides whether to load a skill from its description. Write it in the third person,
explaining what the skill does and when it applies. Use words likely to appear in user requests.

## Skill body

Before writing or revising the body or reference files, load the `{{skill:writing-prompts}}` skill
for guidance on writing model instructions.

Open with a title and a brief purpose statement. Specify the capability, intended result,
constraints, and how to verify the result. Omit general rules the active system prompt already
supplies.

### Progressive disclosure

Keep instructions needed on every use in `SKILL.md`. Keep short examples inline when a
separate file would add a read without saving context. Use these folders as needed:

- `references/` for detailed documentation, examples, and templates
- `scripts/` for executable helpers
- `assets/` for static files such as icons

In `SKILL.md`, give each supporting file’s skill-relative path and say when to read or run it.

## Review

### Static checks

Follow the target harness's skill format and validate the skill with its available tools.
Verify that referenced files exist.

Check that the description distinguishes in-scope requests from near misses. Check the body
against the intended result and constraints, and resolve conflicting or duplicate rules.

Report what you checked. Static validation alone establishes neither activation nor behavior.

### Evaluation

Choose the stages appropriate to the skill's maturity and what changed.

1. **Vibe check.** Try the skill on a few realistic requests. Inspect the results with the user
   and iterate until the skill behaves as intended.
2. **Activation.** Test whether the agent loads the skill for relevant requests and skips it
   for near misses.
3. **Behavior.** Conduct error analysis with the user through open and axial coding. Derive
   evaluators from observed failure modes and compare the agent's performance with and without
   the skill.

Prefer real traces. When they're scarce, use `{{skill:generating-scenarios}}` to prepare inputs for
synthetic traces.

Agree on the scope and cost of formal evaluations with the user before running them.

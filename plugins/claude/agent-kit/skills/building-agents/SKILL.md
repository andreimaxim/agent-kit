---
name: building-agents
description: "Defines, validates, and evaluates reusable subagents, including their role, agent files or configs, tool boundaries, caller input contracts, and behavioral evals. Applies when creating, reviewing, or revising a subagent or agent file (its scope, tools, model, or handoff contract), or evaluating a subagent's behavior."
---

# Building agents

A subagent handles a task another agent delegates to it and returns a result the caller can use.
When revising a subagent, preserve its role and safety boundaries unless the task changes them.

## Name and description

Name the subagent after its role, as in `builder` or `reviewer`.

Describe what the subagent does, when to delegate to it, and what inputs it needs.

## Model and tools

Choose a specific model or reasoning effort only when the role's reasoning, latency, or
cost requirements justify it.

Let the subagent inherit all the caller's tools unless the user specifies a subset.

## System prompt

Load `agent-kit:writing-prompts` before writing or revising the system prompt or caller briefs.

Write a self-contained system prompt. A subagent may not inherit the caller's conversation
or loaded skills.

## Review

### Static checks

Follow the target harness's agent format and validate the definition and manifest with its
available tools.

Check that the description, calling skills, and system prompt agree on the role and required
inputs. Verify that the model and effort fit the role and that tool permissions, including
shell access, enforce the requested restrictions.

Report what you checked. Static validation alone establishes neither routing nor behavior.

### Evaluation

Choose the stages appropriate to the subagent's maturity and what changed.

1. **Vibe check.** Try the subagent on a few realistic tasks. Inspect the results with the user
   and iterate until the subagent behaves as intended.
2. **Routing.** Test whether the caller chooses the subagent for relevant tasks and skips it
   for near misses. Check that the brief supplies the required inputs.
3. **Behavior.** Conduct error analysis with the user through open and axial coding. Derive
   evaluators from observed failure modes. Test the subagent's safety boundaries and include
   a negative control. Compare revisions on the same briefs in fresh sessions.

Prefer real traces. When they're scarce, use `agent-kit:generating-scenarios` to prepare inputs for
synthetic traces.

Agree on the scope and cost of formal evaluations with the user before running them.

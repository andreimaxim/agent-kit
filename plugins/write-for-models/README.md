# write-for-models

The write-for-models plugin helps Claude Code write and revise instructions that an agent reads, such as skills, subagent system prompts, and subagent briefs.

## Skills

- `building-skills` defines, validates, and evaluates reusable skills, including their scope, activation conditions, layout, and references.
- `building-agents` defines, validates, and evaluates reusable subagents, including their role, configuration, tool boundaries, and caller input contracts.
- `writing-prompts` writes and revises instructions for an agent across skill bodies, subagent prompts, and briefs.

## Example prompts

- `/write-for-models:building-skills Create a skill for writing release notes from the current branch's changes. Define when it should load and when it shouldn't.`
- `/write-for-models:building-agents Review agents/dependency-auditor.md. Check whether it can modify files and whether its description tells callers what to supply.`
- `/write-for-models:writing-prompts Review this subagent prompt for repeated or conflicting instructions, and propose a version that states the expected result instead of a step list.`
- `/write-for-models:writing-prompts Write a brief for a reviewing subagent to check the current branch's changes without biasing its conclusion.`

For a repository-specific request, open that repository and identify the file or workflow you want to change.

## Tools and permissions

The plugin contains Markdown instructions. It includes no hooks, executable scripts, MCP servers, package dependencies, or background services.

Claude can read and edit the instruction files relevant to your request. `building-skills` and `building-agents` use the target harness's available tools to validate skills and agents. `building-skills` also checks that referenced files exist.

Both skills ask you to agree on the scope and cost of formal evaluations before running them. Your provider's normal charges apply.

Claude Code's permissions and your project settings still apply to file edits and tool calls.

## License

MIT. See [LICENSE](LICENSE), included in the plugin folder.

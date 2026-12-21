# Install or update Agent Kit

Use the section for the requested platform. Install only on the machine or account the user selected. Compare the installed version with the requested release. Never claim that another client has synced just because one installation succeeded.

## Claude Code

For local desktop and terminal use, sign into the same account and organization in both. If Enterprise policy blocks custom marketplaces, ask the administrator before proceeding. Personal and work accounts have separate installs.

1. Open [Customize > Plugins](https://claude.ai/customize/plugins) in Claude. Choose **Add > Add marketplace**, enter `andreimaxim/agent-kit`, then add the **agent-kit** plugin from that marketplace.
2. Under **Manage marketplaces**, enable **Sync automatically** for the GitHub marketplace.
3. Start a new Claude Code session in Desktop and another in the terminal. Check `/plugin` for `agent-kit@synced` and its version. Run `/reload-plugins` if needed. Check that `/agent-kit:workflow` and `agent-kit:reviewer` are available in both.

For a **CLI-only** installation, use these commands instead of account sync. A second CLI copy can mask the synced version.

```sh
claude plugin marketplace add andreimaxim/agent-kit
claude plugin install agent-kit@andreimaxim
```

To refresh that CLI installation, run `claude plugin marketplace update andreimaxim` and `claude plugin update agent-kit@andreimaxim`, then restart Claude Code. See [synced plugins](https://code.claude.com/docs/en/plugins/loading#synced-plugins).

## Antigravity

Ask Antigravity on the target machine: “Update Agent Kit using the Antigravity section of `andreimaxim/agent-kit/INSTALL.md`.” Run these commands for both first install and update:

```sh
agy plugin install https://github.com/andreimaxim/agent-kit
agy plugin list --json
```

The install replaces the local bundle with the version on `main`. Keep personal edits outside the installed folder. For a specific tag, check out that tag in a clean copy and run `agy plugin install ./plugins/antigravity` from it instead. Confirm `agent-kit` is enabled at the expected version with all 11 skills and `am-implementer`, `am-prover`, `am-reviewer` and `am-writer`. Open fresh CLI and desktop sessions under the same OS user and verify discovery in both. Reinstall on request, never at session startup.

Antigravity accepts only `inherit`, `flash` or `pro` [for subagents](https://antigravity.google/docs/subagents), so Agent Kit uses `model: inherit` for all four. The plugin can’t require Neon High. Select **Gemini Neon** at **High** directly instead of **Orchestrator**. In the desktop app, choose it in the model selector under the prompt box; the conversation keeps it. In the CLI, run `/model` to select Gemini Neon, then `/effort high`; both persist across sessions. See [models](https://antigravity.google/docs/models) and [`/effort`](https://antigravity.google/docs/cli/commands/effort).

## Amp

Add `andreimaxim/agent-kit` as an Amp project. Ask Puck in that project: “Update my personal Agent Kit skills and agents from the latest release.” Run the following in an orb. An orb-local installation would disappear with that orb.

1. Fetch the release tags from this project. Select the requested `vX.Y.Z` tag or the highest published stable version. Record its commit. Read the generated files from that commit, without changing the working branch. Verify `plugins/amp/plugins/agent-kit/kit.json` reports the tag's version. Stop if the tag is missing or inconsistent.
2. Load Amp's `building-skills` and `building-plugins` instructions. Use `amp skills repositories` and `amp plugins repositories` to find the two writable **User** repositories. Use their `amp clone` commands under `~/.cache/amp/repositories/`. For an existing clone, inspect the working tree and unpublished commits first. Preserve unrelated work and stop on conflicts. Fetch and fast-forward a clean clone. If a repository has no first commit, follow Amp's first-push setup.
3. Copy each directory inside `plugins/amp/skills/` to the skills repository root with its bare name and references. Copy `plugins/amp/plugins/agent-kit/` as `agent-kit/` at the plugins repository root. Replace only kit-owned directories, including files removed in the selected release. Keep unrelated skills and plugins. Review changes to existing names before overwriting local customizations. Bare names let `building-skills`, `explaining-code`, `proving-changes` and `writing-prompts` override Amp's defaults.
4. Compare both staged trees to the selected tag. Commit changed files in each personal repository with the tag and source commit. Show both diffs and ask for approval before pushing to either repository. Skip unchanged repositories. Do not change a workspace repository or this project's remote.
5. After approval, publish both and verify both remote heads. If only one push succeeds, report the mismatch, retain the selected tag and finish that same release before starting another. For rollback, repeat with a specified earlier tag. Never force-push.
6. Reload Amp configuration. Check a new thread in a fresh orb for all four overrides, the five `reviewing-changes` references and the tools `am_implementer`, `am_prover`, `am_reviewer`, `am_writer`. Compare the calling skill's `release` to the published agent version. Report the tag, both revisions and anything not verified.

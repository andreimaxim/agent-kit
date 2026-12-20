# write-for-people

The write-for-people plugin helps Claude Code write text that people read, such as explanations of code, names in code, documentation, and website text.

## Skills

- `explaining-code` explains how code works, why it was designed that way, and what a change does.
- `naming-things` chooses, reviews, and upgrades names for code, docs, and domain concepts, reaching for established terms of art, maintaining a ubiquitous language (and challenging misleading conventions), coining concrete nouns or local metaphors when no term exists, and reframing unnamed problems.
- `plain-writing` writes and revises text for standalone messages, documents, websites, and interfaces, using plain language and consistent structure.

## Example prompts

- `/write-for-people:explaining-code Explain how a request reaches the database in this repository. Read the relevant code and show the call path.`
- `/write-for-people:naming-things Review the name documentDate in this checkout. Trace where it is set and read, then recommend a name without editing files.`
- `/write-for-people:naming-things Our payment webhook runs twice on timeout retries and double-charges customers. Before we code anything, help me frame what kind of problem this is.`
- `/write-for-people:naming-things RiskRestrictionService and 'restricted' mode feel vague and bureaucratic. Help me find a concrete name that fits the behavior and gives us clean verbs.`
- `/write-for-people:plain-writing Rewrite this sentence in plain language: We leverage a robust orchestration layer to seamlessly facilitate data ingestion.`
- `/write-for-people:plain-writing Review the text on this website so people can understand it easily. Check sentence structure, word order, and terminology, and preserve the facts and important qualifications.`

For a code question, open the relevant repository and identify an entry point or symbol that exists in it.

## Tools and permissions

The plugin contains Markdown instructions and a license notice. It includes no hooks, executable scripts, MCP servers, package dependencies, or background services.

Claude can read the code and documents relevant to your question. For historical explanations, it can read Git history and related pull requests, issues, or design records through the tools available in your session. Those lookups may contact GitHub or another source you use for the task.

A requested rename can edit files and run the repository's checks. Explanations and naming advice don't authorize unrelated code changes. When useful, the explaining skill can create a rendered page with an available artifact tool or offer an HTML file you can open. Claude Code's permissions and your project settings still apply.

## Sources

`explaining-code` draws on HumanLayer's `show-me` skill and the `explaining-code` skill in Amp's official plugins. `naming-things` adapts Koleman Nix's “How to name things” and draws on Lauren Tan's `reframe` skill in `pstack`.

`plain-writing` adapts Shreya Shankar's “Five Principles for Generating Readable AI Text in Bulk,” published October 29, 2026. It combines the article's principles with the 25 rules and inline examples from `docwriter-org/plain-writing-skill`. Related guidance is grouped by topic, with instructions before explanations and concise `Before` and `After` examples.

The sentence and list-length rules distinguish prose from short labels and required data. The opening Accuracy and output rules require edits to preserve facts and qualifications, exclude code, identifiers, and exact quotations from style changes, and return paste-ready output without unsolicited edit lists.

## License

The plugin's original material and the original plain-writing rules are MIT-licensed. The `LICENSE` file contains the MIT terms and copyright notices for Andrei Maxim and Shreya Shankar.

The article text and transcribed figures in `plain-writing` remain attributed to Shreya Shankar. The article invites readers to use its checklist in coding agents or make a skill from it. Its source repository does not include a license file, and the plugin's MIT notice does not relicense the article.

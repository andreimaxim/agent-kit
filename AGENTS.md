# Agent Kit

- For installation or updates, follow the requested platform in [INSTALL.md](INSTALL.md). A request to update personal Amp skills and agents is not a source release.
- Author skills in `src/skills/` and roles in `src/agents/`. Put platform-specific registration and instructions in `src/build/`. Use one root package version. Add no aliases, migrations or readers for other layouts.
- `npm run check` rebuilds the distributions, typechecks, tests and validates. Keep `plugins/` and `.claude-plugin/marketplace.json` out of source-only commits. Only the release PR should change those files.
- Use Node 24 native TypeScript with erasable syntax. Each file format, directory convention and runtime name has one owner. Keep loading and persistence separate from computation and reporting.
- Follow [src/evals/README.md](src/evals/README.md) for experiments and publication. Ask before running paid evals. Do not edit archived evidence or commit raw SDK sessions.

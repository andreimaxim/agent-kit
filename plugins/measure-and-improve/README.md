# measure-and-improve

The measure-and-improve plugin helps you build and extend evals for an AI system. It currently includes one skill, [`generating-scenarios`](skills/generating-scenarios/SKILL.md), which covers the first step of the workflow below. You carry out the remaining steps separately.

## Eval workflow

1. Generate scenarios. Decide which situations you want to cover and write a realistic user request for each one.
2. Prepare the scenarios for execution. Set up the application state and test data each request needs. Record the expected outcome wherever you already know it. You don't need a complete answer key before you start.
3. Run the scenarios and collect traces. Send each request to the system and capture its actions, tool results and final response.
4. Analyze errors. Read the traces, note the first meaningful mistake in each failed interaction and group similar mistakes into failure modes.
5. Build evaluators. Choose which failure modes matter most and write checks that distinguish those failures from acceptable behavior.

## Skills

Use `generating-scenarios` when you have too few real traces or want to explore a gap in coverage. Claude pauses for your feedback after each step:

1. Claude proposes three sampling dimensions. For a pull request summarizer, you might vary the size of the change, how many services it touches and who will read the summary.
2. Claude generates 20 tuples, each combining one value from each dimension you approved. One tuple might be `(large change, three services, on-call engineer)`.
3. Claude writes one request for each tuple you approve. For example, "I'm on call tonight and this PR is going out in an hour. What changed across the three services, and what should I watch for?"

If most requests lack variety along a particular dimension, Claude shows you examples and suggests how to revise the dimensions. It stops before execution or grading.

## Example prompts

- `Let's prepare the data for synthetic traces for the upgrading-gems skill.`
- `Our pull request summaries look good on small changes. Help me extend the eval to cover changes that span several services.`

## Tools and permissions

Claude can read project files and existing evals. It delegates tuple generation to a subagent, then uses a fresh subagent to write the request for each approved tuple. These calls use your session's permissions and can incur model charges.

## Sources

The workflow draws on Shreya Shankar and Hamel Husain's [guide to synthetic data](https://hamel.dev/blog/posts/evals-faq/what-is-the-best-approach-for-generating-synthetic-data.html) and their course materials on [generating synthetic data](https://github.com/ai-evals-course/evals-skills/tree/main/skills/generate-synthetic-data) and [writing user requests independently](https://github.com/ai-evals-course/cartwheel-homeworks/tree/main/scenarios/skill).

## License

MIT. See [LICENSE](LICENSE), included in the plugin folder.

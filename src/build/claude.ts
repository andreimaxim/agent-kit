import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as Kit from "./kit.ts";

export const claudePath = `plugins/claude/${Kit.name}`;
export const reviewToolName = `mcp__${Kit.name}__review_changes`;

export function runtimeName(id: string) {
  return `${Kit.name}:${id}`;
}

export function marketplace() {
  return {
    name: "andreimaxim",
    description: Kit.description,
    owner: Kit.author,
    plugins: [{ name: Kit.name, source: `./${claudePath}` }],
  };
}

export function buildClaude(destination: string, exclude?: Kit.Exclusion) {
  Kit.write(join(destination, ".claude-plugin/plugin.json"), Kit.manifest);
  Kit.writeSkills(destination, {
    agent: runtimeName,
    skill: runtimeName,
    dispatch: `Call \`${reviewToolName}\` once with a \`briefs\` object keyed by ${Kit.profiles.join(", ")}. Match the returned agent IDs to their final reports. A start is not a completed review. Report any missing or denied review.`,
  }, exclude);

  const agents = Kit.agents(exclude).map(agent => ({
    ...agent, model: "opus", effort: "medium",
    ...(agent.name === "writer" ? { tools: ["Read", "Glob", "Grep"] } : {}),
  }));
  const mod = readFileSync(join(import.meta.dirname, "runtime/claude.js"), "utf8");
  Kit.write(join(destination, "hooks/hooks.json"), { modules: ["./register.js"] });
  Kit.write(join(destination, "hooks/register.js"),
    `const agents = ${JSON.stringify(agents, null, 2)};\nconst profiles = ${JSON.stringify(Kit.profiles)};\n\n${mod}`);
}

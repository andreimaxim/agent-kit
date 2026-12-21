import { join } from "node:path";
import { stringify } from "yaml";
import * as Kit from "./kit.ts";

export const claudePath = `plugins/claude/${Kit.name}`;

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
    handoff: "paths",
  }, exclude);

  for (const { name, description, prompt } of Kit.agents(exclude)) {
    const header = stringify({
      name, description, model: "opus", effort: "medium",
      ...(name === "writer" ? { tools: "Read, Glob, Grep" } : {}),
    }, { lineWidth: 0 });
    Kit.write(join(destination, "agents", `${name}.md`), `---\n${header}---\n\n${prompt}`);
  }
}

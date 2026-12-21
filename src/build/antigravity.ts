import { join } from "node:path";
import { stringify } from "yaml";
import * as Kit from "./kit.ts";

export function buildAntigravity(destination: string) {
  const agent = (name: string) => `am-${name}`;
  Kit.write(join(destination, "plugin.json"), Kit.manifest);
  for (const { name, description, prompt } of Kit.agents()) {
    const header = stringify({
      name: agent(name), description, model: "inherit", subagent: true,
      ...(name === "writer" ? { tools: ["read_file", "send_message"] } : {}),
    }, { lineWidth: 0 });
    Kit.write(join(destination, "agents", `${name}.md`), `---\n${header}---\n\n${prompt}`);
  }
  Kit.writeSkills(destination, {
    agent,
    skill: name => name,
    handoff: "contents",
    dispatch: "Launch a fresh `{{agent:reviewer}}` subagent for each brief in parallel. Wait for all reports before triage.",
  });
}

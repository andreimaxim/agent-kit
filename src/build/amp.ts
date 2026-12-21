import { copyFileSync } from "node:fs";
import { join } from "node:path";
import * as Kit from "./kit.ts";

export function buildAmp(destination: string) {
  const plugin = join(destination, "plugins", Kit.name);
  const roles = Kit.agents().map(({ name, description, prompt }) => {
    Kit.write(join(plugin, "agents", `${name}.md`), prompt);
    return { name, description };
  });
  Kit.write(join(plugin, "kit.json"), { version: Kit.version, roles });
  copyFileSync(join(import.meta.dirname, "runtime/amp.ts"), join(plugin, "index.ts"));
  Kit.writeSkills(destination, {
    agent: role => `am_${role}`,
    skill: name => name,
    delegation: `Find the named am_ tools with tool_search. Pass each assignment as \`brief\` and set \`release\` to \"${Kit.version}\". If the releases differ, stop and report the mismatch.`,
    handoff: "contents",
    dispatch: "Call `{{agent:reviewer}}` once per brief in parallel using Promise.all in code_exec. Wait for all reports before triage.",
  });
}

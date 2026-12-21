import type { PluginAPI } from "@ampcode/plugin";
import { readFileSync } from "node:fs";
import kit from "./kit.json" with { type: "json" };

export const description = "Delegate implementation, verification, review and writing to independent Agent Kit agents.";

export default function register(amp: PluginAPI) {
  for (const { name, description } of kit.roles) {
    const prompt = readFileSync(new URL(`./agents/${name}.md`, import.meta.url), "utf8");
    const agent = amp.createAgent({
      name: `agent-kit:${name}`,
      model: "openai/gpt-6.3-astra",
      reasoningEffort: name === "implementer" || name === "reviewer" ? "high" : "medium",
      instructions: `Perform only your assigned role. Return the result or blocker to the caller.\n${prompt}`,
      tools: name === "writer"
        ? { include: ["Read"], exclude: ["tool_search", "code_exec"] }
        : { exclude: ["am_*", "Task", "create_thread"] },
    });
    amp.registerTool({
      name: `am_${name}`,
      description,
      inputSchema: {
        type: "object",
        properties: {
          brief: { type: "string", description: "Self-contained assignment with scope, constraints and relevant evidence." },
          release: { type: "string", description: "The release specified in the calling Agent Kit skill." },
        },
        required: ["brief", "release"],
        additionalProperties: false,
      },
      async execute({ brief, release }, ctx) {
        if (release !== kit.version) {
          throw new Error(`Agent Kit mismatch: skill ${release}, agents ${kit.version}. Update both from one tag before delegating.`);
        }
        if (typeof brief !== "string" || !brief.trim()) throw new Error("Supply a nonempty brief.");
        const result = await agent.run(brief, { parentThreadID: ctx.thread.id });
        return result.text;
      },
    });
  }
}

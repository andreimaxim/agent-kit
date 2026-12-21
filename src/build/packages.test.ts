import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import type { PluginAPI, PluginToolContext, PluginToolDefinition } from "@ampcode/plugin";
import { parse } from "yaml";
import register from "../../plugins/amp/plugins/agent-kit/index.ts";
import { claudePath } from "./claude.ts";
import * as Kit from "./kit.ts";

const claude = join(Kit.kitRoot, claudePath);
const agy = join(Kit.kitRoot, "plugins/antigravity");
const amp = join(Kit.kitRoot, "plugins/amp");
const read = (file: string) => readFileSync(file, "utf8");

test("only the native Antigravity package is visible to bulk install", () => {
  const root = join(Kit.kitRoot, "plugins");
  const visible = readdirSync(root).filter(dir => ["plugin.json", ".claude-plugin/plugin.json"]
    .some(file => existsSync(join(root, dir, file))));
  assert.deepEqual(visible, ["antigravity"]);
  const catalog = JSON.parse(read(join(Kit.kitRoot, ".claude-plugin/marketplace.json")));
  assert.deepEqual(catalog.plugins, [{ name: "agent-kit", source: "./plugins/claude/agent-kit" }]);
  for (const file of [join(claude, ".claude-plugin/plugin.json"), join(agy, "plugin.json"), join(amp, "plugins/agent-kit/kit.json")]) {
    assert.equal(JSON.parse(read(file)).version, Kit.version);
  }
});

test("all packages ship the same skills and references with native dispatch", () => {
  for (const [dir, reviewer, workflow, profile] of [
    [claude, "agent-kit:reviewer", "agent-kit:workflow", "the absolute path to"],
    [amp, "am_reviewer", "workflow", "the contents of"],
    [agy, "am-reviewer", "workflow", "the contents of"],
  ]) {
    const skills = join(dir, "skills");
    assert.deepEqual(readdirSync(skills).sort(), Kit.skillNames);
    for (const name of Kit.skillNames) {
      const text = read(join(skills, name, "SKILL.md"));
      assert.doesNotMatch(text, /\{\{/);
      if (name === "shaping") {
        assert.ok(text.includes(`start with ${workflow}.`));
        assert.ok(text.includes(`\`${reviewer}\` ${profile} [plan-review.md]`));
      }
      if (name === "reviewing-changes") {
        assert.ok(text.includes(`\`${reviewer}\``));
        if (dir === claude) {
          assert.match(text, /Launch one fresh `agent-kit:reviewer` in parallel for each review profile/);
          assert.match(text, /the absolute path to its profile/);
        } else {
          assert.match(text, /Include the contents of that profile/);
        }
      }
      for (const [, ref] of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
        assert.ok(existsSync(join(skills, name, ref)), ref);
      }
    }
  }
  assert.equal(existsSync(join(claude, "hooks")), false);
  assert.deepEqual(readdirSync(join(claude, "agents")).sort(), Kit.agentNames.map(name => `${name}.md`));
  for (const agent of Kit.agents()) {
    const text = read(join(agy, "agents", `${agent.name}.md`));
    const meta = parse(text.split("---\n")[1]);
    assert.equal(meta.name, `am-${agent.name}`);
    assert.equal(meta.subagent, true);
    assert.equal(meta.model, "inherit");
    assert.ok(text.endsWith(agent.prompt));

    const native = read(join(claude, "agents", `${agent.name}.md`));
    assert.deepEqual(parse(native.split("---\n")[1]), {
      name: agent.name, description: agent.description, model: "opus", effort: "medium",
      ...(agent.name === "writer" ? { tools: "Read, Glob, Grep" } : {}),
    });
    assert.ok(native.endsWith(`---\n\n${agent.prompt}`));
  }
});

test("Amp registers each role's model and rejects mismatched releases before starting it", async () => {
  const tools = new Map<string, PluginToolDefinition>();
  const runs: unknown[] = [];
  const settings: Record<string, unknown> = {};
  register({
    registerTool(tool: PluginToolDefinition) { tools.set(tool.name, tool); },
    createAgent({ name, model, reasoningEffort, instructions }: { name: string, model: string, reasoningEffort: string, instructions: string }) {
      settings[name] = { model, reasoningEffort };
      return { run(brief: string, options: unknown) {
        runs.push({ brief, options });
        return { text: instructions };
      } };
    },
  } as unknown as PluginAPI);
  assert.deepEqual([...tools.keys()], ["am_implementer", "am_prover", "am_reviewer", "am_writer"]);
  const astra = (reasoningEffort: string) => ({ model: "openai/gpt-6.3-astra", reasoningEffort });
  assert.deepEqual(settings, {
    "agent-kit:implementer": astra("high"),
    "agent-kit:prover": astra("medium"),
    "agent-kit:reviewer": astra("high"),
    "agent-kit:writer": astra("medium"),
  });
  const ctx = { thread: { id: "T-parent" } } as unknown as PluginToolContext;
  const reviewer = tools.get("am_reviewer")!;
  const skill = read(join(amp, "skills/reviewing-changes/SKILL.md"));
  const release = skill.match(/set `release` to "([^"]+)"/)?.[1];
  assert.equal(release, Kit.version);
  await assert.rejects(reviewer.execute({ brief: "test", release: "other" }, ctx), /mismatch/);
  await assert.rejects(reviewer.execute({ brief: " ", release }, ctx), /nonempty/);
  assert.equal(runs.length, 0);
  const answer = await reviewer.execute({ brief: "design", release }, ctx);
  assert.match(String(answer), /independent technical reviewer/);
  assert.deepEqual(runs, [{ brief: "design", options: { parentThreadID: "T-parent" } }]);
});

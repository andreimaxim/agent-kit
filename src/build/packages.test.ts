import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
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
  for (const [dir, reviewer, workflow] of [
    [claude, "mcp__agent-kit__review_changes", "agent-kit:workflow"],
    [amp, "am_reviewer", "workflow"],
    [agy, "am-reviewer", "workflow"],
  ]) {
    const skills = join(dir, "skills");
    assert.deepEqual(readdirSync(skills).sort(), Kit.skillNames);
    for (const name of Kit.skillNames) {
      const text = read(join(skills, name, "SKILL.md"));
      assert.doesNotMatch(text, /\{\{/);
      if (name === "shaping") assert.ok(text.includes(`start with ${workflow}.`));
      if (name === "reviewing-changes") assert.ok(text.includes(reviewer));
      for (const [, ref] of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
        assert.ok(existsSync(join(skills, name, ref)), ref);
      }
    }
  }
  for (const agent of Kit.agents()) {
    const text = read(join(agy, "agents", `${agent.name}.md`));
    const meta = parse(text.split("---\n")[1]);
    assert.equal(meta.name, `am-${agent.name}`);
    assert.equal(meta.subagent, true);
    assert.ok(text.endsWith(agent.prompt));
  }
});

test("Amp rejects mismatched releases before starting a new agent", async () => {
  const tools = new Map<string, PluginToolDefinition>();
  const runs: unknown[] = [];
  register({
    registerTool(tool: PluginToolDefinition) { tools.set(tool.name, tool); },
    createAgent({ instructions }: { instructions: string }) {
      return { run(brief: string, options: unknown) {
        runs.push({ brief, options });
        return { text: instructions };
      } };
    },
  } as unknown as PluginAPI);
  assert.deepEqual([...tools.keys()], ["am_implementer", "am_prover", "am_reviewer", "am_writer"]);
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

test("Claude Code registers the shipped mod and dispatches independent reviews", t => {
  const dir = mkdtempSync(join(tmpdir(), "agent-kit-mod-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(claude, dir, { recursive: true });
  copyFileSync(join(import.meta.dirname, "runtime/review.test.ts"), join(dir, "review.test.ts"));
  execFileSync("claude", ["plugin", "test", dir], { stdio: "inherit" });
});

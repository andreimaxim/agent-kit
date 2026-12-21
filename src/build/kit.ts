import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parse } from "yaml";
import pkg from "../../package.json" with { type: "json" };

export const kitRoot = resolve(import.meta.dirname, "../..");
const source = join(kitRoot, "src");
export const { name, version, description, author } = pkg;
export const manifest = { name, version, description, author };
export const skillNames = readdirSync(join(source, "skills")).sort();
export const agentNames = readdirSync(join(source, "agents")).map(file => file.replace(/\.md$/, "")).sort();

export interface Exclusion {
  kind: "skills" | "agents";
  name: string;
}

export function write(file: string, data: string | object) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
}

function definition(text: string, expected: string) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]+)$/.exec(text);
  if (!match) throw new Error(`Missing frontmatter or body: ${expected}`);
  const { name, description } = parse(match[1]);
  if (name !== expected || typeof description !== "string" || !description.trim() || !match[2].trim()) {
    throw new Error(`Invalid name, description or body: ${expected}`);
  }
  return { name: expected, description, prompt: match[2].trimStart() };
}

export function agents(exclude?: Exclusion) {
  return agentNames.filter(role => exclude?.kind !== "agents" || role !== exclude.name)
    .map(role => definition(readFileSync(join(source, "agents", `${role}.md`), "utf8"), role));
}

export const profiles = readdirSync(join(source, "skills/reviewing-changes/references"))
  .map(file => file.replace(/\.md$/, "")).sort();

interface Binding {
  agent: (name: string) => string;
  skill: (name: string) => string;
  dispatch: string;
  delegation?: string;
}

export function writeSkills(destination: string, binding: Binding, exclude?: Exclusion) {
  for (const skill of skillNames) {
    if (exclude?.kind === "skills" && skill === exclude.name) continue;
    const dir = join(destination, "skills", skill);
    cpSync(join(source, "skills", skill), dir, { recursive: true });
    const file = join(dir, "SKILL.md");
    const template = readFileSync(file, "utf8").replace("{{dispatch-reviews}}", binding.dispatch);
    let text = template.replace(/\{\{(agent|skill):([\w-]+)\}\}/g, (_, kind: "agent" | "skill", id: string) => {
      if (!(kind === "agent" ? agentNames : skillNames).includes(id)) {
        throw new Error(`${skill} references unknown ${kind}: ${id}`);
      }
      return binding[kind](id);
    });
    if (text.includes("{{")) throw new Error(`Unresolved instruction in ${skill}`);
    if (binding.delegation && template.includes("{{agent:")) {
      text = text.replace(/^(# .+)$/m, `$1\n\n${binding.delegation}`);
    }
    definition(text, skill);
    write(file, text);
    if (skill === "plain-writing") cpSync(join(kitRoot, "LICENSE"), join(dir, "LICENSE"));
  }
}

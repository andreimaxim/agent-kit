import { expect, test } from "claude-code/testing";

const tool = "mcp__agent-kit__review_changes";
const briefs = { correctness: "a", design: "b", readability: "c", security: "d", testing: "e" };

test("the mod registers the four roles and the batch tool", async ($, on) => {
  const names = [];
  on("agent.register", ($, spec) => {
    names.push(spec.name);
    if (spec.name === "writer") expect(spec.tools).toEqual(["Read", "Glob", "Grep"]);
    return { value: { agent: `agent-kit:${spec.name}` } };
  });
  on("tool.register", ($, spec) => {
    names.push(spec.name);
    return { value: { tool } };
  });
  on("session.start", () => ({ cwd: "/work" }));
  await $.session.start({ surface: "terminal", isInteractive: true, cwd: "/work" });
  expect(names).toEqual(["implementer", "prover", "reviewer", "writer", "review_changes"]);
});

test("bad profile sets never launch a partial review", async ($, on) => {
  let starts = 0;
  on("agent.spawn", () => { starts++; return { deny: "unexpected" }; });
  const { testing, ...partial } = briefs;
  for (const input of [partial, { ...briefs, design: "  " }, { ...briefs, extra: "surprise" }]) {
    const response = await $.tool.call({ tool, briefs: input });
    expect(response.result).toContain("No reviews started");
  }
  expect(starts).toBe(0);
});

test("each reviewer receives only its brief and failed starts stay visible", async ($, on) => {
  const calls = [];
  on("agent.spawn", ($, event) => {
    expect(event.subagent_type).toBe("agent-kit:reviewer");
    calls.push([event.description, event.prompt]);
    return event.description === "security" ? { deny: "limit" } : { model: "test" };
  });
  const response = await $.tool.call({ tool, briefs });
  expect(calls.sort()).toEqual(Object.entries(briefs));
  const jobs = JSON.parse(response.result);
  expect(jobs.find(job => job.profile === "security").reason).toBe("limit");
  expect(jobs.filter(job => job.status === "unconfirmed").length).toBe(4);
});

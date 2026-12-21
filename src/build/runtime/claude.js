const reviewTool = {
  name: "review_changes",
  description: "Start one independent reviewer per profile. Supply a complete brief for each. Returns start IDs or failures, not findings.",
  inputSchema: {
    type: "object",
    properties: {
      briefs: {
        type: "object",
        properties: Object.fromEntries(profiles.map(key => [key, { type: "string", minLength: 1 }])),
        required: profiles,
        additionalProperties: false,
      },
    },
    required: ["briefs"],
    additionalProperties: false,
  },
};

export function register(on) {
  const hasReviewer = agents.some(agent => agent.name === "reviewer");
  on("session.start", async ($, event, next) => {
    for (const agent of agents) await $.agent.register(agent);
    if (hasReviewer) await $.tool.register(reviewTool);
    return next(event);
  });

  if (!hasReviewer) return;
  on("tool.run", { tool: "mcp__agent-kit__review_changes" }, async ($, { briefs }) => {
    if (!briefs || Object.keys(briefs).length !== profiles.length ||
        profiles.some(key => typeof briefs[key] !== "string" || !briefs[key].trim())) {
      return { result: `Supply one nonempty brief for each of: ${profiles.join(", ")}. No reviews started.` };
    }
    const starts = await Promise.all(profiles.map(async profile => {
      try {
        const { agentId, deny } = await $.agent.spawn({
          subagentType: "agent-kit:reviewer", description: profile, prompt: briefs[profile],
        });
        if (deny) return { profile, status: "denied", reason: deny };
        return agentId ? { profile, status: "started", agentId } : { profile, status: "unconfirmed" };
      } catch (error) {
        return { profile, status: "unconfirmed", reason: String(error) };
      }
    }));
    return { result: JSON.stringify(starts) };
  });
}

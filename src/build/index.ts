import { rmSync } from "node:fs";
import { join } from "node:path";
import { buildAmp } from "./amp.ts";
import { buildAntigravity } from "./antigravity.ts";
import { buildClaude, claudePath, marketplace } from "./claude.ts";
import * as Kit from "./kit.ts";

const plugins = join(Kit.kitRoot, "plugins");
rmSync(plugins, { recursive: true, force: true });
buildClaude(join(Kit.kitRoot, claudePath));
buildAntigravity(join(plugins, "antigravity"));
buildAmp(join(plugins, "amp"));
Kit.write(join(Kit.kitRoot, ".claude-plugin/marketplace.json"), marketplace());
console.log(`Agent Kit ${Kit.version}: ${Kit.skillNames.length} skills, ${Kit.agentNames.length} agents`);

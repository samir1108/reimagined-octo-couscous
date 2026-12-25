import fs from "node:fs";
import path from "node:path";
import {
  BASE_SESSIONS,
  CONTEXTS,
  DEPTHS,
  DOMAINS_PER_UNIVERSE,
  MODES,
  SESSION_DOMAINS,
  SESSION_UNIVERSE_SIZE,
  expandBaseSession,
  universeStats,
} from "../src/lib/session/universe/index.ts";
import { HUMAN_DIMENSIONS } from "../src/lib/human/dimensions.ts";

const dimLabel = new Map(HUMAN_DIMENSIONS.map((d) => [d.key, d.label]));
const stats = universeStats();

const lines = [];
lines.push(`# ConsciousOS — The ${SESSION_UNIVERSE_SIZE.toLocaleString()}-Session Universe`);
lines.push("");
lines.push(
  `**${stats.domains} domains × ${stats.basePerDomain} base sessions = ${stats.baseSessions.toLocaleString()} base designs** — each expanding across ${stats.contexts} life contexts × ${stats.depths} depth levels × ${stats.modes} experience modes = **${stats.total.toLocaleString()} sessions**, built on ${stats.widgetCount.toLocaleString()} live widgets and 100 Human Model dimensions.`,
);
lines.push("");
lines.push("Formula: `25 × 40 × 5 × 5 × 4 = 100,000`");
lines.push("");
lines.push("## Domains");
lines.push("");
lines.push("| # | Code | Domain | Base | Sessions | Threads (subdomains) | Observed dimensions |");
lines.push("|---|---|---|---:|---:|---|---|");
SESSION_DOMAINS.forEach((d, i) => {
  lines.push(
    `| ${i + 1} | ${d.code} | ${d.label} | ${DOMAINS_PER_UNIVERSE} | ${stats.byDomain[d.id].total.toLocaleString()} | ${d.threads.length} | ${d.dimensions.map((k) => dimLabel.get(k) ?? k).join(", ")} |`,
  );
});
lines.push("");
lines.push("## Variant axes");
lines.push("");
lines.push("### Contexts (5)");
lines.push("");
for (const c of CONTEXTS) lines.push(`- **${c.label}** (\`${c.code}\`) — ${c.phrase}. *${c.prompt}*`);
lines.push("");
lines.push("### Depth levels (5)");
lines.push("");
for (const d of DEPTHS) lines.push(`- **${d.label}** (\`${d.code}\`, level ${d.level}, ×${d.minutesScale}, ${d.steps} steps) — ${d.rule}`);
lines.push("");
lines.push("### Experience modes (4)");
lines.push("");
for (const m of MODES) lines.push(`- **${m.label}** (\`${m.code}\`) — ${m.description}`);
lines.push("");
lines.push("## Session id format");
lines.push("");
lines.push("`CS-<CODE>-<NNN>-<ctx>-<depth>-<mode>` → e.g. `CS-OBS-001-wk-i-gu`");
lines.push("");
lines.push("Every session resolves deterministically through `getUniverseSession(id)`; 1,000 base designs carry `CS-<CODE>-<NNN>` ids.");
lines.push("");

// One fully detailed sample per domain.
lines.push("## Detailed samples — one per domain");
lines.push("");
for (const domain of SESSION_DOMAINS) {
  const base = BASE_SESSIONS.find((b) => b.domain === domain.id);
  if (!base) continue;
  const session = expandBaseSession(base, "work", "intermediate", "guided");
  lines.push(`### ${session.title} — \`${session.id}\``);
  lines.push("");
  lines.push(`- **Domain:** ${domain.label} (${domain.code}) · **Subdomain:** ${session.classification.subdomain}`);
  lines.push(`- **Capabilities:** ${session.classification.capabilities.join(", ")}`);
  lines.push(`- **Methodology:** ${session.classification.methodology.join(", ")}`);
  lines.push(`- **Objective:** ${session.objective.primary}`);
  lines.push(`- **Intended experience:** ${session.objective.intendedExperience}`);
  lines.push(`- **Eligible gates:** ${session.eligibility.suitableStates.join(", ")} · **Durations:** ${session.eligibility.availableDurations.join(", ")} min · **Difficulty:** ${session.eligibility.difficulty} (${session.eligibility.difficultyLevel})`);
  if (session.eligibility.exclusionRules.length) {
    lines.push(`- **Exclusions / safety:** ${session.eligibility.exclusionRules.join(" ")}`);
  }
  lines.push("");
  lines.push("| Step | Experience | Widget | Engine | Min | Collects |");
  lines.push("|---:|---|---|---|---:|---|");
  for (const step of session.experience.steps) {
    lines.push(
      `| ${step.order} | ${step.title} | \`${step.widgetId}\` | ${step.engine} | ${step.durationMinutes} | ${step.collects.join(", ")} |`,
    );
  }
  lines.push("");
  lines.push(`*Tracking:* ${[...session.tracking.inputMetrics, ...session.tracking.outputMetrics, ...session.tracking.reflectionMetrics].map((m) => `${m.label} [${m.evidence}]`).join("; ")}`);
  lines.push("");
  lines.push(`*Progression:* prerequisites ${session.progression.prerequisites.join(", ") || "none"} → next ${session.progression.recommendedNext.join(", ") || "open"}`);
  lines.push("");
}

const out = path.join(process.cwd(), "docs", "SESSION_UNIVERSE_100K.md");
fs.writeFileSync(out, lines.join("\n"), "utf8");
console.log(`wrote docs/SESSION_UNIVERSE_100K.md (${lines.length} lines) · ${SESSION_UNIVERSE_SIZE} sessions · ${stats.widgetCount} widgets`);

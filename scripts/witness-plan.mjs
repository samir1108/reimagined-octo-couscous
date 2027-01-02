/**
 * Generates the THE WITNESS build plan (63 chats across 11 phases).
 * Output: docs/games/THE-WITNESS/PLAN.md and docs/games/THE-WITNESS/witness-chats.json
 *
 * Run: node scripts/witness-plan.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const PHASES = [
  {
    key: "A", name: "Audit & architecture", chats: [
      ["Repository & engine audit", "Audit auth, profile, karma, v-level, h-level, mirrors, analytics, session engine, orb, nav, arcade kernel, three layer.", "docs/games/THE-WITNESS/AUDIT.md"],
      ["Game module architecture", "Create src/games/witness/ module tree and public API.", "src/games/witness/"],
      ["Data model & migrations", "game_witness_* tables, RLS, idempotent reward keys, migrations.", "supabase/migrations/"],
      ["Kernel", "deterministic rng, tick loop, input abstraction, reduced-motion hook, audio bus.", "src/games/witness/engine/"],
    ],
  },
  {
    key: "B", name: "Entry & shell", chats: [
      ["Route & discovery card", "Route /app/games/witness, arcade-style discovery card linking to it.", "src/App.tsx"],
      ["Screen state machine", "intro → world select → level select → play → complete → reflect.", "src/games/witness/state/"],
      ["Persistence store & sync", "Local progress store with Supabase sync and conflict policy.", "src/games/witness/state/"],
      ["World map shell", "The map of 7 worlds with unlock states.", "src/games/witness/ui/"],
    ],
  },
  {
    key: "C", name: "Gameplay engine", chats: [
      ["3D world layer", "R3F canvas, camera drift, lights, particle weather per world.", "src/games/witness/worlds/"],
      ["Object & spawner system", "Objects with lifetimes, motion curves, tracking and hit tests.", "src/games/witness/engine/"],
      ["Observation task framework", "Task definition → validation → feedback contract shared by all 12 mechanics.", "src/games/witness/engine/"],
      ["Hint system", "Progressive hints with cost-free access and telemetry.", "src/games/witness/engine/"],
      ["Scoring & completion", "Completion conditions, attempts, stars, replay scoring.", "src/games/witness/engine/"],
      ["Adaptive difficulty", "Signal → adjustment rules, manual override, never feels unfair.", "src/games/witness/engine/"],
      ["Level schema & validator", "Typed level definition, validator and 105-level content contract.", "src/games/witness/levels/"],
      ["Telemetry events", "Typed event set: starts, completions, abandon, retry, hints, replays.", "src/games/witness/integrate/"],
    ],
  },
  {
    key: "D", name: "12 observation mechanics", chats: [
      ["M01 Moving thoughts", "Direction, speed, repetition, appearance, disappearance.", "src/games/witness/mechanics/m01.ts"],
      ["M02 Pattern observation", "Changes in multi-object patterns.", "src/games/witness/mechanics/m02.ts"],
      ["M03 Distraction resistance", "Relevant vs irrelevant signals.", "src/games/witness/mechanics/m03.ts"],
      ["M04 Emotional weather", "Atmosphere transitions and noticing them.", "src/games/witness/mechanics/m04.ts"],
      ["M05 Perspective shift", "Same scene from different viewpoints.", "src/games/witness/mechanics/m05.ts"],
      ["M06 Memory observation", "Remember then compare the environment.", "src/games/witness/mechanics/m06.ts"],
      ["M07 Silent discovery", "Find hidden objects through subtle clues.", "src/games/witness/mechanics/m07.ts"],
      ["M08 Multi-object tracking", "Follow several moving objects.", "src/games/witness/mechanics/m08.ts"],
      ["M09 Change detection", "Notice gradual change and name what changed.", "src/games/witness/mechanics/m09.ts"],
      ["M10 Reaction vs response", "Choose pause vs immediate action.", "src/games/witness/mechanics/m10.ts"],
      ["M11 Attention switching", "Alternate between two observation objectives.", "src/games/witness/mechanics/m11.ts"],
      ["M12 Meta-observation", "Reflect on how attention shifted during the level.", "src/games/witness/mechanics/m12.ts"],
    ],
  },
  {
    key: "E", name: "7 worlds (visual builds)", chats: [
      ["World 01 — The Arrival", "Celestial landscape, first discoveries.", "src/games/witness/worlds/arrival.tsx"],
      ["World 02 — The Thought Garden", "Floating garden with thought particles.", "src/games/witness/worlds/garden.tsx"],
      ["World 03 — The Emotion Sea", "Ocean with changing weather.", "src/games/witness/worlds/sea.tsx"],
      ["World 04 — The Distraction Maze", "Geometric moving labyrinth.", "src/games/witness/worlds/maze.tsx"],
      ["World 05 — The Mirror Chamber", "Reflective architecture.", "src/games/witness/worlds/mirror.tsx"],
      ["World 06 — The Silence Valley", "Minimal landscape with sound discovery.", "src/games/witness/worlds/valley.tsx"],
      ["World 07 — The Witness Sanctuary", "Golden celestial sanctuary.", "src/games/witness/worlds/sanctuary.tsx"],
    ],
  },
  {
    key: "F", name: "Level content — 105 levels", chats: [
      ["World 01 levels (15)", "Write 15 handcrafted levels: intro → skill → mastery.", "src/games/witness/levels/world01.ts"],
      ["World 02 levels (15)", "15 levels built on M01/M02/M08.", "src/games/witness/levels/world02.ts"],
      ["World 03 levels (15)", "15 levels built on M04/M09/M12.", "src/games/witness/levels/world03.ts"],
      ["World 04 levels (15)", "15 levels built on M03/M11/M05.", "src/games/witness/levels/world04.ts"],
      ["World 05 levels (15)", "15 levels built on M05/M06/M07.", "src/games/witness/levels/world05.ts"],
      ["World 06 levels (15)", "15 levels built on M07/M09/M10.", "src/games/witness/levels/world06.ts"],
      ["World 07 levels (15)", "15 combined mastery levels across all mechanics.", "src/games/witness/levels/world07.ts"],
    ],
  },
  {
    key: "G", name: "Progression", chats: [
      ["Path of the Witness", "7 progression dimensions and unlock rules.", "src/games/witness/state/progression.ts"],
      ["Unlocks & gating", "World gates, mechanic gating, no streak punishment.", "src/games/witness/state/"],
      ["Collectibles & story fragments", "Environmental collectibles and fragments.", "src/games/witness/levels/"],
      ["Cosmetic variations & replay modes", "World variants and replay rules.", "src/games/witness/worlds/"],
    ],
  },
  {
    key: "H", name: "UX screens", chats: [
      ["Discovery + introduction + cinematic opening", "03 screens.", "src/games/witness/ui/"],
      ["World select + world intro", "02 screens.", "src/games/witness/ui/"],
      ["Level select", "Level grid with states and mastery marks.", "src/games/witness/ui/"],
      ["Gameplay HUD + pause", "Minimal HUD overlays, pause menu.", "src/games/witness/ui/"],
      ["Completion + reward reveal", "Completion card and reward ceremony.", "src/games/witness/ui/"],
      ["Reflection screen", "Optional reflection, skippable.", "src/games/witness/ui/"],
      ["Progression map + stats + settings", "03 screens.", "src/games/witness/ui/"],
    ],
  },
  {
    key: "I", name: "Audio & animation", chats: [
      ["Ambience & cue engine", "Per-world sound palette and feedback cues.", "src/games/witness/audio/"],
      ["Motion system", "Camera drift, transitions, particle motion, reduced-motion states.", "src/games/witness/worlds/"],
      ["Audio/motion settings", "Volume, ambience toggle, reduced motion control.", "src/games/witness/ui/"],
    ],
  },
  {
    key: "J", name: "ConsciousOS integration", chats: [
      ["Karma adapter", "Idempotent karma awards through existing service.", "src/games/witness/integrate/karma.ts"],
      ["V-level & H-level evidence", "Evidence records with confidence; never write official level.", "src/games/witness/integrate/"],
      ["Mirrors adapter", "Map observations to existing mirror categories/IDs.", "src/games/witness/integrate/"],
      ["Analytics & reflection bridge", "Analytics events + hand-off into Session engine reflection.", "src/games/witness/integrate/"],
    ],
  },
  {
    key: "K", name: "QA, accessibility, release", chats: [
      ["Accessibility pass", "Text size, colour-independent signals, keyboard, no mandatory timers.", "src/games/witness/"],
      ["Test suites & performance", "Schema validation tests, mechanic logic tests, perf budget.", "src/test/"],
      ["Release & post-launch", "Production deploy, smoke test, telemetry check.", "docs/games/THE-WITNESS/"],
    ],
  },
];

const PHASE_LETTERS = PHASES.map((p) => p.key);
const chats = [];
let n = 0;
for (const phase of PHASES) {
  for (const [title, goal, scope] of phase.chats) {
    n += 1;
    const id = `W-${String(n).padStart(2, "0")}`;
    chats.push({
      id,
      phase: `${phase.key} — ${phase.name}`,
      phaseKey: phase.key,
      title,
      goal,
      scope,
      dependsOn: n === 1 ? [] : [`W-${String(n - 1).padStart(2, "0")}`],
    });
  }
}

const promptFor = (c) =>
  [
    `You are chat ${c.id} — "${c.title}" — in THE WITNESS build plan.`,
    "",
    `Goal: ${c.goal}`,
    `Scope: ${c.scope}`,
    `Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry ${c.id}).`,
    `Depends on: ${c.dependsOn.length ? c.dependsOn.join(", ") : "none (first chat)"}.`,
    "",
    "Rules:",
    "- Stay inside this chat's scope; do not start later chats.",
    "- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.",
    "- Every behaviour change ships with a test.",
    "- Run eslint on touched files and the targeted tests before finishing.",
    "- Append one line to docs/games/THE-WITNESS/progress.md when done.",
  ].join("\n");

const md = [];
md.push("# THE WITNESS — BUILD PLAN (63 chats)");
md.push("");
md.push("**Source spec:** `docs/games/THE-WITNESS/SPEC.md` (the 15-section master prompt).");
md.push("**Audit:** `docs/games/THE-WITNESS/AUDIT.md` (W-01 result).");
md.push("**Machine-readable:** `docs/games/THE-WITNESS/witness-chats.json`.");
md.push("");
md.push("| # | Phase | Title | Scope |");
md.push("|---|---|---|---|");
for (const c of chats) md.push(`| ${c.id} | ${c.phase} | ${c.title} | \`${c.scope}\` |`);
md.push("");
md.push("---");
md.push("");
for (const phase of PHASES) {
  md.push(`## Phase ${phase.key} — ${phase.name}`);
  md.push("");
  for (const c of chats.filter((x) => x.phaseKey === phase.key)) {
    md.push(`### ${c.id} — ${c.title}`);
    md.push("");
    md.push(`- **Goal:** ${c.goal}`);
    md.push(`- **Scope:** \`${c.scope}\``);
    md.push(`- **Depends on:** ${c.dependsOn.join(", ") || "—"}`);
    md.push("");
    md.push("```text");
    md.push(promptFor(c));
    md.push("```");
    md.push("");
  }
  md.push("---");
  md.push("");
}

fs.mkdirSync(path.join(ROOT, "docs/games/THE-WITNESS"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "docs/games/THE-WITNESS/PLAN.md"), md.join("\n") + "\n");
fs.writeFileSync(
  path.join(ROOT, "docs/games/THE-WITNESS/witness-chats.json"),
  JSON.stringify({ total: chats.length, chats }, null, 2) + "\n",
);
fs.writeFileSync(
  path.join(ROOT, "docs/games/THE-WITNESS/progress.md"),
  ["# THE WITNESS — chat progress", "", "| Chat | Status | Files | Notes |", "|---|---|---|---|", ""].join("\n"),
);

console.log("witness chats:", chats.length, "phases:", PHASE_LETTERS.length);

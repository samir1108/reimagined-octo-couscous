import fs from "fs";
import path from "path";
import { UNIVERSES } from "../docs/arcade-300/games.data.mjs";

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const CURVES = {
  speed: { param: "Speed multiplier", unit: "x", values: [1.0, 1.12, 1.25, 1.4, 1.58, 1.78, 2.0, 2.25] },
  density: { param: "Spawns per wave", unit: "", values: [4, 5, 6, 8, 10, 12, 15, 18] },
  precision: { param: "Timing / aim window", unit: "ms", values: [420, 360, 300, 250, 200, 160, 125, 95] },
  memory: { param: "Pattern length", unit: " items", values: [3, 4, 5, 6, 7, 8, 9, 10] },
  complexity: { param: "Simultaneous rules", unit: "", values: [1, 2, 2, 3, 3, 4, 4, 5] },
  endurance: { param: "Hold target", unit: "s", values: [12, 18, 24, 30, 38, 46, 55, 65] },
  rhythm: { param: "BPM", unit: "", values: [72, 80, 88, 96, 104, 112, 120, 130] },
  chaos: { param: "Disruption events / min", unit: "", values: [1, 2, 3, 4, 5, 6, 8, 10] },
  strategy: { param: "Constraint layers", unit: "", values: [1, 2, 2, 3, 3, 4, 4, 5] },
  narrative: { param: "Consequence branches", unit: "", values: [2, 2, 3, 3, 4, 4, 5, 6] },
};

const STAGES = [
  "Arrival", "First Resistance", "Opening", "Pressure", "Deepening", "The Wall", "Surrender", "Integration",
];
const REWARDS = [
  "palette shift", "new sound layer", "sigil unlocked", "journal card", "new stage variant",
  "cosmetic aura", "new lore fragment", "mastery badge",
];
const FAIL_LINES = [
  "the scene softens instead of punishing",
  "the run ends with a quiet breath screen",
  "a short reflection prompt appears",
  "you are returned to the last stable beat",
  "the darkness warms into an invitation",
];

const U = [
  "deha", "manas", "buddhi", "ahamkara", "chitta", "prana", "tejas", "ojas",
  "vak", "hasta", "pada", "netra", "karna", "twak", "jihva", "ghrana",
  "hridaya", "nabhi", "murdhan", "kanda", "muladhara", "svadhisthana", "manipura", "anahata",
];

function uniq(arr, n) {
  return Array.from(new Set(arr)).slice(0, n);
}

function parseUniverse(u, ui) {
  const games = u.games.map((line, gi) => {
    const [name, fantasy, verb, obstacle, twist, curve, mode] = line.split("|").map((x) => x.trim());
    const number = ui * 25 + gi + 1;
    return {
      number,
      id: `arcade-${String(number).padStart(3, "0")}-${slug(name)}`,
      name, fantasy, verb, obstacle, twist, curve, mode,
      universe: u.id,
      universeName: u.name,
    };
  });
  return { ...u, games };
}

const ALL = UNIVERSES.map(parseUniverse);
const TOTAL = ALL.reduce((n, u) => n + u.games.length, 0);

let lineCount = 0;
const out = [];
const emit = (s = "") => {
  const lines = String(s).split("\n");
  for (const l of lines) out.push(l);
};

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ front matter â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function frontMatter() {
  const total = ALL.reduce((n, u) => n + u.games.length, 0);
  emit(`# Conscious Arcade 300 â€” Product Requirements Document`);
  emit(``);
  emit(`> **Status:** Draft 1.0 Â· **Owner:** ConsciousOS Â· **Scope:** ${total} original games across ${ALL.length} universes Â· **Audience:** AI implementation agents, game designers, engineers, QA`);
  emit(`>`);
  emit(`> This document is the single source of truth for building the Conscious Arcade. Every game has an ID, a fantasy, a core loop, a level curve, an art/audio direction, telemetry, accessibility requirements, acceptance tests and a prompt-ready build brief.`);
  emit(``);
  emit(`---`);
  emit(``);
  emit(`## Table of Contents`);
  emit(``);
  emit(`1. Executive Summary`);
  emit(`2. Product Vision, Pillars & Non-Negotiables`);
  emit(`3. Players, Jobs & Success Metrics`);
  emit(`4. Design Foundations (world-class rules)`);
  emit(`5. The Twelve Universes`);
  emit(`6. Game Kernel Architecture`);
  emit(`7. Data Contracts & Schemas`);
  emit(`8. Art Bible`);
  emit(`9. Audio Bible`);
  emit(`10. Input, Haptics & Bio-signals`);
  emit(`11. Progression, Mastery & Unlocks`);
  emit(`12. Telemetry & Evidence Integration`);
  emit(`13. Accessibility & Inclusion`);
  emit(`14. Localisation`);
  emit(`15. Safety, Ethics & Wellbeing`);
  emit(`16. Performance & Device Budgets`);
  emit(`17. QA Strategy & Definition of Done`);
  emit(`18. AI Build Protocol`);
  emit(`19. Delivery Roadmap (12 waves)`);
  emit(`20. Game Catalog Index (300)`);
  emit(`21. Per-Game Specifications (300 games)`);
  emit(`22. Appendices`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 1 */
  emit(`## 1. Executive Summary`);
  emit(``);
  emit(`The Conscious Arcade is **${total} original games** organised into **${ALL.length} universes**. It is not a mini-game collection or a set of reskins. Each game is a complete, authored experience with:`);
  emit(``);
  emit(`- a distinct fantasy and emotional arc;`);
  emit(`- one legible core verb and a deep mastery curve;`);
  emit(`- a specific contemplative or cognitive faculty it trains;`);
  emit(`- its own art palette, sound palette, UI skin and progression;`);
  emit(`- evidence-backed telemetry that feeds the user's twin, V-level and capability model;`);
  emit(`- a strict accessibility and wellbeing baseline.`);
  emit(``);
  emit(`### 1.1 Why ${total}`);
  emit(``);
  emit(`A single game is a feature. A universe is a habit. A library of 300 games across 12 universes gives every nervous-system state, time-of-day and level of readiness a door to walk through.`);
  emit(`Users do not need to choose the "right" game â€” the Arcade's recommendation layer maps current state (energy, time budget, V-level, active loop) to a universe and three candidate games.`);
  emit(``);
  emit(`### 1.2 What ships`);
  emit(``);
  emit(`| Deliverable | Target |`);
  emit(`|---|---|`);
  emit(`| Playable games | 300 (12 Ã— 25) |`);
  emit(`| Universes | ${ALL.length} |`);
  emit(`| Game modes | 3 â€” Short, Medium, Deep |`);
  emit(`| Shared kernel modules | 1 deterministic kernel + 18 subsystems |`);
  emit(`| Locales at launch | en, hi (architecture supports 24) |`);
  emit(`| Platforms | Web PWA (primary), iOS/Android wrappers, tablet |`);
  emit(`| Offline | All games fully playable offline |`);
  emit(`| Telemetry | Every session emits an outcome record to evidence_records |`);
  emit(`| Accessibility | WCAG 2.2 AA + reduced-motion + one-switch baseline |`);
  emit(``);
  emit(`### 1.3 North Star`);
  emit(``);
  emit(`**Return Rate after 7 days for players who complete one Short game in each of three universes.**`);
  emit(``);
  emit(`Secondary stars: session completion rate â‰¥ 78%, "I felt something" feedback â‰¥ 60%, D7 retention â‰¥ 35%, no dark patterns.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 2 */
  emit(`## 2. Product Vision, Pillars & Non-Negotiables`);
  emit(``);
  emit(`### 2.1 Vision`);
  emit(``);
  emit(`An inner training world disguised as play. Every game is a mirror that teaches attention, breath, feeling, thinking and being â€” using mechanics that feel like games, not exercises.`);
  emit(``);
  emit(`### 2.2 Design Pillars`);
  emit(``);
  for (const [i, [title, body]] of [
    ["One Verb, Infinite Depth", "A player must understand the game in under ten seconds. Mastery must still feel distant after twenty plays."],
    ["The Mechanic Is the Teaching", "Never explain the lesson in a popup. The rule of the game IS the insight. Copy appears only after play, as a reflection."],
    ["Beauty Is a Feature", "Every screen must look like a still from an animated film. Palette, glow, typography, motion and sound are spec'd per game."],
    ["Feel First, Think Later", "The first ten seconds should produce a felt shift: calm, sharpness, curiosity or warmth."],
    ["No Shame Loops", "Failure is soft. No lives lost animations that humiliate. Failure returns you to the loop with a breath."],
    ["Respect the Nervous System", "No flashing above 3 Hz, no manipulative streak guilt, no fake urgency, no dark patterns. Sessions end cleanly."],
    ["Every Session Leaves Evidence", "One outcome record per finished session, with protagonist metrics tied to the trained faculty."],
    ["Works Offline, Works Muted, Works One-Handed", "No game requires sound, a network, or two hands to be playable."],
  ].entries()) {
    emit(`**Pillar ${i + 1} â€” ${title}.** ${body}`);
    emit(``);
  }
  emit(`### 2.3 Non-Negotiables`);
  emit(``);
  for (const x of [
    "60 fps on mid-tier mobile, 30 fps floor on low-tier; time-to-interaction < 1.2s after tap.",
    "Every game playable with touch, mouse and keyboard.",
    "No real-money purchases, loot boxes, ads, or attention traps inside games.",
    "No game requires microphone or camera; those are optional enhancers only.",
    "All games pause cleanly on blur, tab switch, or incoming call and resume at the same beat.",
    "Data minimisation: only telemetry fields listed in section 12 may be emitted.",
  ]) emit(`- ${x}`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 3 */
  emit(`## 3. Players, Jobs & Success Metrics`);
  emit(``);
  emit(`### 3.1 Personas`);
  emit(``);
  emit(`| Persona | Context | Job to be done | Favourite universes |`);
  emit(`|---|---|---|---|`);
  emit(`| The Overwhelmed Professional | 2-minute breaks between meetings | Regain focus and calm quickly | Drishti, Prana, Rasa |`);
  emit(`| The Seekers | Evening practice, journaling | Go deeper into self-inquiry and witness | Sakshi, Atma-Vichara, Swapna |`);
  emit(`| The Habit Builder | Early morning, tracking streaks | Build discipline and consistency | Sankalpa, Deha |`);
  emit(`| The Puzzle Mind | Commute, lunch | Sharpen thinking with real challenge | Buddhi, Karma |`);
  emit(`| The Heart-Led Player | Emotional moments | Feel and process emotion safely | Hridaya, Rasa |`);
  emit(`| The Kid-at-Heart | Weekend downtime | Pure fun with a wholesome core | Lila, Rasa |`);
  emit(``);
  emit(`### 3.2 Jobs`);
  emit(``);
  emit(`1. **When I have 3 minutes and feel scattered, I want a single legible loop that pulls me back into my body.**`);
  emit(`2. **When I feel flat, I want to be surprised by beauty and play.**`);
  emit(`3. **When I am restless, I want a game that meets my energy and then slows it.**`);
  emit(`4. **When I have 20 minutes, I want depth: strategy, narrative, mastery.**`);
  emit(`5. **When I finish, I want a quiet record of what happened â€” not a slot machine.**`);
  emit(``);
  emit(`### 3.3 Metrics`);
  emit(``);
  emit(`| Metric | Definition | Target |`);
  emit(`|---|---|---|`);
  emit(`| First-session completion | % of started games finished or intentionally ended | â‰¥ 80% |`);
  emit(`| Short game D1 repeat | % playing any arcade game again next day | â‰¥ 30% |`);
  emit(`| Universe breadth | Median universes tried per week | â‰¥ 2 |`);
  emit(`| Mastery progression | % sessions that beat previous best | 35â€“55% |`);
  emit(`| Felt shift | Post-session one-tap "How do you feel?" | â‰¥ 60% positive |`);
  emit(`| Reflective writing | % deep sessions ending with a note | â‰¥ 25% |`);
  emit(`| Crash-free sessions | Crash-free rate | â‰¥ 99.7% |`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 4 */
  emit(`## 4. Design Foundations â€” What "World-Class" Means`);
  emit(``);
  emit(`### 4.1 The First 30 Seconds`);
  emit(``);
  emit(`1. Title card: name, one line fantasy, and a single Begin button within 800 ms of tap.`);
  emit(`2. The game teaches by doing â€” the first interaction is always obvious and forgiving.`);
  emit(`3. The first success arrives within 6 seconds and shows one clear cause-and-effect moment.`);
  emit(`4. A single, beautiful sound confirms the first success.`);
  emit(`5. There is never a tutorial wall on first open.`);
  emit(``);
  emit(`### 4.2 Session Shape`);
  emit(``);
  emit(`| Mode | Length | Structure | Save |`);
  emit(`|---|---|---|---|`);
  emit(`| Short | 2â€“8 min | 1â€“5 rounds, immediate score, quick finish | Best score + streak |`);
  emit(`| Medium | 10â€“20 min | 3 acts, one escalation, new mechanic per act | Stage checkpoint |`);
  emit(`| Deep | 20â€“45 min | 5 acts, narrative or systemic arc, 2â€“3 endings | Full run save |`);
  emit(``);
  emit(`### 4.3 The Escalation Law`);
  emit(``);
  emit(`Each game escalates along exactly ONE primary curve (Speed, Density, Precision, Memory, Complexity, Endurance, Rhythm, Chaos, Strategy, Narrative) and softens it with ONE comfort axis. The difficulty table in each game spec defines both.`);
  emit(``);
  emit(`### 4.4 Mastery Signals`);
  emit(``);
  emit(`Every game must define an explicit mastery sign â€” what a 100-hour player does visibly better than a 1-hour player: smoother paths, earlier anticipation, fewer corrections, longer stillness, better timing margins.`);
  emit(``);
  emit(`### 4.5 Failure Philosophy`);
  emit(``);
  emit(`Failure must:`);
  emit(`- be soft and fast (< 1.2s to retry);`);
  emit(`- explain with a single line, never a lecture;`);
  emit(`- preserve partial score;`);
  emit(`- never punish with flashing red, loud alarms, or loss of progress.`);
  emit(``);
  emit(`### 4.6 The Reflection Card`);
  emit(``);
  emit(`After every run, a one-card reflection appears (skippable): one sentence tying the mechanic to life, and one optional prompt to journal. Example: "You waited for the gap. Where else could waiting be a skill?"`);
  emit(``);
  emit(`### 4.7 Delight Budget`);
  emit(``);
  emit(`Every game must have at least **three wow moments** â€” bespoke micro-delights such as a crescendo, a reveal, a transformation, a harmonic bloom or a physical feedback surprise. Each game spec lists a Delight Beat in "Content & Progression".`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 5 */
  emit(`## 5. The ${ALL.length} Universes`);
  emit(``);
  emit(`| # | Universe | Faculty | Palette | Sound | Games |`);
  emit(`|---|---|---|---|---|---|`);
  ALL.forEach((u, i) => emit(`| ${i + 1} | ${u.name} â€” ${u.title.split("â€”")[1]?.trim() || u.title} | ${u.focus} | ${u.palette} | ${u.sound} | ${u.games.length} |`));
  emit(``);
  emit(`Each universe has a shared art direction, a shared audio engine preset, a shared input grammar, and a signature collection meta-layer (e.g. Drishti has "flames lit", Prana has "breath cycles", Rasa has "ragas heard").`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 6 */
  emit(`## 6. Game Kernel Architecture`);
  emit(``);
  emit(`All 300 games run on one deterministic kernel. Games never own the loop; they implement contracts.`);
  emit(``);
  emit(`### 6.1 Kernel Layers`);
  emit(``);
  emit(`1. **Clock** â€” fixed timestep 60 Hz simulation + variable render interpolation. Deterministic given seed.`);
  emit(`2. **Scene Manager** â€” boot / intro / teach / play / reflect / complete; pause-safe.`);
  emit(`3. **Input Abstraction** â€” pointer, touch, keyboard, gamepad, microphone level, camera motion, device motion. Every input maps to the same semantic events.`);
  emit(`4. **Game Contract** â€” init, update(dt), render(ctx), onPointer, onKey, onMic, onMotion, onPause, onResume, onComplete.`);
  emit(`5. **Asset Kit** â€” palette tokens, glow, vignette, noise, particle library, text renderer, icon set.`);
  emit(`6. **Audio Bus** â€” generative bed, SFX voices, score-reactive adaptivity; one shared WebAudio context.`);
  emit(`7. **Progression** â€” best score, mastery level, streaks, unlock flags, per-game localStorage schema and cloud sync.`);
  emit(`8. **Telemetry** â€” buffered events, batched; offline queue; one outcome per session.`);
  emit(`9. **Accessibility** â€” reduced motion, high contrast, large targets, captions, haptics-off, sound-off, colour-blind palettes.`);
  emit(`10. **Localisation** â€” string table, RTL support for copy outside play.`);
  emit(``);
  emit(`### 6.2 Game Module Contract`);
  emit(``);
  emit(`Every game folder under \`src/games/<universe>/<game-id>/\` must contain:`);
  emit(``);
  emit(`| File | Purpose | Max LOC |`);
  emit(`|---|---|---|`);
  emit(`| manifest.ts | id, title, oneLine, universe, mechanic, curve, mode, unlock, assets, tags | 80 |`);
  emit(`| config.ts | tuning constants, level table, parameter curves | 150 |`);
  emit(`| sim.ts | deterministic simulation (no DOM, no React) | 600 |`);
  emit(`| render.ts | canvas/WebGL renderer with palette tokens | 500 |`);
  emit(`| index.tsx | React shell: mount canvas, lifecycle, HUD overlays | 250 |`);
  emit(`| content.ts | level names, flavour lines, reflection copy | 120 |`);
  emit(`| telemetry.ts | event emitters specific to the game | 60 |`);
  emit(`| tests/sim.test.ts | deterministic scenario tests | 120 |`);
  emit(`| README.md | design summary and controls | 40 |`);
  emit(``);
  emit(`### 6.3 Kernel API (TypeScript sketch)`);
  emit(``);
  emit(`\`\`\`ts`);
  emit(`interface GameContext {`);
  emit(`  width: number; height: number; dpr: number;`);
  emit(`  palette: Palette; audio: AudioBus; haptics: Haptics;`);
  emit(`  input: InputState; telemetry: Telemetry; progress: ProgressStore;`);
  emit(`  level: number; seed: number; mode: "short" | "medium" | "deep";`);
  emit(`}`);
  emit(`interface GameSim<State, Input> {`);
  emit(`  create(ctx: GameContext): State;`);
  emit(`  update(state: State, input: Input, dt: number): State;`);
  emit(`  score(state: State): number;`);
  emit(`  isComplete(state: State): boolean;`);
  emit(`  outcome(state: State): OutcomeRecord;`);
  emit(`}`);
  emit(`interface GameRenderer<State> {`);
  emit(`  draw(ctx: CanvasRenderingContext2D, state: State, kit: RenderKit): void;`);
  emit(`}`);
  emit(`\`\`\``);
  emit(``);
  emit(`### 6.4 Folder Tree`);
  emit(``);
  emit(`\`\`\``);
  emit(`src/games/`);
  emit(`  kernel/            clock, scene, input, audio, assets, render, telemetry, progress`);
  emit(`  universes/`);
  emit(`    drishti/ prana/ sakshi/ deha/ hridaya/ atma-vichara/`);
  emit(`    sankalpa/ buddhi/ karma/ rasa/ swapna/ lila/`);
  emit(`  shell/             ArcadeShell, StarMap, UniverseMap, RunScreen, ReflectionCard`);
  emit(`\`\`\``);
  emit(``);
  emit(`### 6.5 The Three Shared Shells`);
  emit(``);
  emit(`- **StarMap** â€” the home of the Arcade: 12 constellations, 25 stars each. A completed game lights its star.`);
  emit(`- **RunScreen** â€” universal wrapper: title, timer/progress, score, pause, leave.`);
  emit(`- **ReflectionCard** â€” post-run card with insight line, best score, journal prompt, replay/return.`);
  emit(``);
  emit(`### 6.6 Audio Architecture`);
  emit(``);
  emit(`Each universe owns a generative audio bed (drone, pad, raga scale, percussive signature). Each game adds up to 8 SFX voices. `);
  emit(`Rules: no clipping, master limiter at -1 dBFS, music ducks 40% under SFX, all sounds synthesised at runtime (no network audio), startup audio starts only after the first gesture.`);
  emit(``);
  emit(`### 6.7 Determinism & Replay`);
  emit(``);
  emit(`All randomness flows through a seeded PRNG (mulberry32). A run can be replayed from \`{gameId, seed, inputLog}\`. This enables ghost replays, debugging, fair leaderboards and automated tests.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 7 */
  emit(`## 7. Data Contracts & Schemas`);
  emit(``);
  emit(`### 7.1 Manifest Schema`);
  emit(``);
  emit(`\`\`\`json`);
  emit(`{`);
  emit(`  "id": "arcade-001-the-one-flame",`);
  emit(`  "number": 1,`);
  emit(`  "name": "The One Flame",`);
  emit(`  "universe": "drishti",`);
  emit(`  "mechanic": "sustained attention",`);
  emit(`  "mode": "short",`);
  emit(`  "curve": "speed",`);
  emit(`  "durationSec": 120,`);
  emit(`  "unlock": { "vLevel": 1 },`);
  emit(`  "controls": ["pointer"],`);
  emit(`  "faculty": ["attention", "focus"],`);
  emit(`  "telemetry": ["start", "success", "miss", "complete"]`);
  emit(`}`);
  emit(`\`\`\``);
  emit(``);
  emit(`### 7.2 Outcome Record`);
  emit(``);
  emit(`\`\`\`ts`);
  emit(`interface ArcadeOutcome {`);
  emit(`  gameId: string;`);
  emit(`  universeId: string;`);
  emit(`  mode: "short" | "medium" | "deep";`);
  emit(`  startedAt: string;`);
  emit(`  durationMs: number;`);
  emit(`  score: number;`);
  emit(`  bestScoreBefore: number;`);
  emit(`  accuracy: number;        // 0..1`);
  emit(`  consistency: number;     // 0..1`);
  emit(`  failCount: number;`);
  emit(`  comboMax: number;`);
  emit(`  calmIndex: number;       // 0..1 derived`);
  emit(`  seed: number;`);
  emit(`  version: 1;`);
  emit(`}`);
  emit(`\`\`\``);
  emit(``);
  emit(`### 7.3 Progress Store`);
  emit(``);
  emit(`Per game: \`bestScore\`, \`playCount\`, \`masteryLevel\` (0â€“10), \`lastPlayed\`, \`streak\`, \`stars\` (0â€“3). Stored in local IndexedDB with cloud sync to Supabase table \`arcade_progress\` (wave 0 migration).`);
  emit(``);
  emit(`### 7.4 Telemetry Envelope`);
  emit(``);
  emit(`\`\`\`json`);
  emit(`{ "v": 1, "gameId": "â€¦", "t": 1730000000, "type": "arcade_event", "name": "round_complete", "props": { } }`);
  emit(`\`\`\``);
  emit(``);
  emit(`### 7.5 Level Table Schema`);
  emit(``);
  emit(`Each game config exports \`LEVELS: LevelDef[]\` of length 8, where \`LevelDef = { name, durationSec, param, comfort, reward }\`.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 8 */
  emit(`## 8. Art Bible`);
  emit(``);
  emit(`### 8.1 Visual Language`);
  emit(``);
  emit(`- **Surfaces:** deep night gradients with luminous focal elements. Every scene reads clearly in 1 second.`);
  emit(`- **Light:** soft additive glow on interactive elements only â€” never on UI chrome.`);
  emit(`- **Shapes:** rounded organic geometry; no sharp edges on first-play objects.`);
  emit(`- **Particles:** 3â€“4 layers of depth, slow drift, low density (< 300 particles).`);
  emit(`- **Typography:** one display font (light weight, generous tracking) + one UI font (medium). No more than 2 sizes in play area.`);
  emit(`- **Colour control:** each universe has 1 accent, 1 secondary, 2 neon tokens; use only these in game canvas.`);
  emit(``);
  emit(`### 8.2 Per-Universe Palettes`);
  emit(``);
  emit(`| Universe | Palette | Accent |`);
  emit(`|---|---|---|`);
  ALL.forEach((u) => emit(`| ${u.name} | ${u.palette} | ${u.color} |`));
  emit(``);
  emit(`### 8.3 Motion Principles`);
  emit(``);
  emit(`- Everything eases; nothing snaps. Default spring: stiffness 160, damping 20.`);
  emit(`- Glow pulses at 0.1â€“0.3 Hz for calm, 0.5â€“1.0 Hz for engagement.`);
  emit(`- Camera drift: maximum 4 px/s unless gameplay demands movement.`);
  emit(`- Reduced motion: remove drift, parallax, particles and shake; keep readability.`);
  emit(``);
  emit(`### 8.4 UI Chrome`);
  emit(``);
  emit(`- 3-screen rule: Intro â†’ Play â†’ Result. Nothing else.`);
  emit(`- HUD shows score, time/level, one status symbol. Maximum four elements.`);
  emit(`- Buttons â‰¥ 44 px touch target. All chrome respects safe-area insets.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 9 */
  emit(`## 9. Audio Bible`);
  emit(``);
  emit(`### 9.1 The Generative Sound Engine`);
  emit(``);
  emit(`- A shared \`AudioBus\` renders all sound with WebAudio nodes. No audio files over 50 KB.`);
  emit(`- Each universe maps to a raga/scale family and a rhythmic signature (see universe table).`);
  emit(`- Adaptive layers: Base drone â†’ Play layer â†’ Mastery layer â†’ Reward swell.`);
  emit(`- The engine fades in over 1.2 s and fades out over 0.8 s.`);
  emit(``);
  emit(`### 9.2 Sound Design Rules`);
  emit(``);
  emit(`| Event | Sound |`);
  emit(`|---|---|`);
  emit(`| Success | soft bell / pluck, rising fifth |`);
  emit(`| Near miss | airy tick, no negativity |`);
  emit(`| Milestone | chime cluster, stereo bloom |`);
  emit(`| Failure | low soft thud, never harsh |`);
  emit(`| Complete | short release swell, returning to quiet |`);
  emit(``);
  emit(`### 9.3 Silence`);
  emit(``);
  emit(`Silence is an instrument. Deep games reserve at least 8 seconds of pure ambient texture per act. No UI sounds play over completion copy.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 10 */
  emit(`## 10. Input, Haptics & Bio-signals`);
  emit(``);
  emit(`### 10.1 Input Matrix`);
  emit(``);
  emit(`| Input | Support | Notes |`);
  emit(`|---|---|---|`);
  emit(`| Pointer / touch | Required | Primary across all 300 games |`);
  emit(`| Keyboard | Required for desktop | Arrows, WASD, Space, letters |`);
  emit(`| Gamepad | Optional | Maps to pointer abstraction |`);
  emit(`| Microphone | Optional enhancer | Only volume envelope; never raw audio stored |`);
  emit(`| Camera | Optional enhancer | On-device silhouette motion only |`);
  emit(`| Device motion | Optional | Tilt and shake abstractions |`);
  emit(``);
  emit(`### 10.2 Haptics`);
  emit(``);
  emit(`Haptics vocabulary: \`tap\`, \`soft\`, \`success\`, \`milestone\`, \`warm\`. Must be toggleable. Never used for failure.`);
  emit(``);
  emit(`### 10.3 Bio-signal Ethics`);
  emit(``);
  emit(`Bio inputs are never required, never recorded, processed on-device, and always opt-in with a clear sentence. If the signal is lost, the game falls back seamlessly to pointer input.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 11 */
  emit(`## 11. Progression, Mastery & Unlocks`);
  emit(``);
  emit(`### 11.1 Mastery Levels per Game`);
  emit(``);
  emit(`| Mastery | Unlock | Feeling |`);
  emit(`|---|---|---|`);
  emit(`| 0 | first play | "I get it" |`);
  emit(`| 1 | complete once | "I can do this" |`);
  emit(`| 2 | beat Level 4 | "I'm improving" |`);
  emit(`| 3 | score 2Ã— first best | "It's becoming natural" |`);
  emit(`| 4 | reach Level 7 | "I see the pattern" |`);
  emit(`| 5 | finish all 8 levels | "I can teach this" |`);
  emit(`| 6 | three perfect rounds | "Precision" |`);
  emit(`| 7 | no-miss deep run | "Ease" |`);
  emit(`| 8 | top 10% time in zone | "Flow" |`);
  emit(`| 9 | mastery badge | "Mastery" |`);
  emit(`| 10 | signature challenge | "Legend" |`);
  emit(``);
  emit(`### 11.2 Stars`);
  emit(``);
  emit(`Each game awards up to 3 stars per run: â˜… Completion, â˜…â˜… Skill threshold, â˜…â˜…â˜… Mastery threshold.`);
  emit(`Stars light constellated nodes in the StarMap. Each universe's 25 stars form a constellation; completing a constellation unlocks a contemplative "Siddhi" card.`);
  emit(``);
  emit(`### 11.3 Streaks â€” Kindly`);
  emit(``);
  emit(`Streaks reward returns but never shame. Missing a day freezes, not breaks, if the user had a 7+ day streak. Copy always invites, never accuses.`);
  emit(``);
  emit(`### 11.4 Recommendation Logic`);
  emit(``);
  emit(`Inputs: hour, energy band, V-level, active loop, last played universe, time budget. Output: universe + 3 games. Avoid repeating a universe more than twice in a row.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 12 */
  emit(`## 12. Telemetry & Evidence Integration`);
  emit(``);
  emit(`### 12.1 Event Names`);
  emit(``);
  emit(`\`arcade_start\`, \`arcade_level_start\`, \`arcade_success\`, \`arcade_miss\`, \`arcade_near_miss\`, \`arcade_pause\`, \`arcade_resume\`, \`arcade_level_complete\`, \`arcade_complete\`, \`arcade_reflect\`, \`arcade_abandon\`.`);
  emit(``);
  emit(`### 12.2 Mapping to Evidence`);
  emit(``);
  emit(`Each universe maps to an evidence dimension:`);
  emit(``);
  emit(`| Universe | Evidence dimension | Faculties |`);
  emit(`|---|---|---|`);
  for (const [u, dim] of [
    ["Drishti", "attention_stability"], ["Prana", "nervous_system_regulation"], ["Sakshi", "witness_capacity"],
    ["Deha", "interoception"], ["Hridaya", "emotional_coherence"], ["Atma-Vichara", "self_inquiry"],
    ["Sankalpa", "willpower"], ["Buddhi", "cognitive_capacity"], ["Karma", "values_in_action"],
    ["Rasa", "auditory_rhythm", "creative_flow"], ["Swapna", "imagination"], ["Lila", "playfulness_joy"],
  ]) emit(`| ${u} | ${dim} | |`);
  emit(``);
  emit(`One \`ArcadeOutcome\` is written per completed session via the existing observation pipeline (\`writeObservations\`). No outcome is written for games abandoned before 50% progress.`);
  emit(``);
  emit(`### 12.3 Privacy`);
  emit(``);
  emit(`- No raw pointer paths, no raw audio, no camera frames sent anywhere.`);
  emit(`- Aggregates only. User can delete arcade history from Data Controls.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 13 */
  emit(`## 13. Accessibility & Inclusion`);
  emit(``);
  emit(`Every game must pass this checklist:`);
  emit(``);
  emit(`- [ ] Keyboard playable end-to-end (tab + activate controls);`);
  emit(`- [ ] One-switch mode where possible; hold-to-charge has keyboard fallback;`);
  emit(`- [ ] Colour-blind safe palettes (tested with deuteranopia/protanopia sim);`);
  emit(`- [ ] Reduced motion honoured;`);
  emit(`- [ ] Sound-off fully playable with visual cues; captions for significant sounds;`);
  emit(`- [ ] Touch targets â‰¥ 44 px; safe-area insets respected;`);
  emit(`- [ ] Text contrast â‰¥ 4.5:1;`);
  emit(`- [ ] Font scaling up to 200% for UI chrome;`);
  emit(`- [ ] No flashing > 3 Hz;`);
  emit(`- [ ] Timing windows adjustable Â±30% in settings;`);
  emit(`- [ ] Dyslexia-friendly option; short lines.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 14 */
  emit(`## 14. Localisation`);
  emit(``);
  emit(`- All strings live in \`locales/en.json\`, \`hi.json\`; no hardcoded English in components.`);
  emit(`- Canvas text uses the localisation table passed into the game context.`);
  emit(`- RTL layout for Arabic/Hebrew in shell; games are direction-agnostic.`);
  emit(`- Copy tone: short, vivid, non-lecturing. One metaphor per line.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 15 */
  emit(`## 15. Safety, Ethics & Wellbeing`);
  emit(``);
  emit(`### 15.1 Red Lines`);
  emit(``);
  emit(`- No game depicts self-harm, death of a real person, or graphic injury.`);
  emit(`- No game encourages sleep deprivation, breath holding past comfort, or fasting.`);
  emit(`- No game diagnoses, claims to heal, or replaces medical care.`);
  emit(`- No manipulative loss-aversion mechanics, no fake scarcity.`);
  emit(``);
  emit(`### 15.2 Breath & Body Safety`);
  emit(``);
  emit(`- Breath holds are always soft, never intense, with a visible escape to breathe normally.`);
  emit(`- Games never reward breath retention as a competitive high score without warnings.`);
  emit(`- "Stop and breathe" button always available in deep sessions.`);
  emit(``);
  emit(`### 15.3 Emotional Safety`);
  emit(``);
  emit(`- Emotion games never force disclosure; skip is always visible.`);
  emit(`- Heavy themes include a gentle aftercare card with grounding.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 16 */
  emit(`## 16. Performance & Device Budgets`);
  emit(``);
  emit(`| Budget | Max |`);
  emit(`|---|---|`);
  emit(`| JS for one game (gzipped) | 45 KB |`);
  emit(`| Kernel (gzipped) | 60 KB |`);
  emit(`| Canvas draw calls per frame | 300 |`);
  emit(`| Active particles | 400 |`);
  emit(`| First interactive | 1.2 s on 4G / mid-tier mobile |`);
  emit(`| Memory | 90 MB |`);
  emit(`| Audio voices | 24 simultaneous |`);
  emit(`| Telemetry batch | 10 events |`);
  emit(``);
  emit(`Lazy-load games one at a time. Kernel preloads only input, audio and shell.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 17 */
  emit(`## 17. QA Strategy & Definition of Done`);
  emit(``);
  emit(`### 17.1 Automated`);
  emit(``);
  emit(`- Deterministic unit tests per sim (seed + input log â†’ expected score).`);
  emit(`- Accessibility audit (axe) on the shell and every overlay.`);
  emit(`- Visual regression snapshots at 3 viewports Ã— 2 themes Ã— 2 reduced-motion.`);
  emit(`- Performance budget gate in CI.`);
  emit(`- Telemetry schema validation.`);
  emit(``);
  emit(`### 17.2 Manual Playtest per Game`);
  emit(``);
  emit(`- 5 first-time players: can they start playing in < 15 s without instructions?`);
  emit(`- 3 repeat players: is there a visible skill ceiling above 10 plays?`);
  emit(`- 1 accessibility session: keyboard-only and reduced-motion.`);
  emit(``);
  emit(`### 17.3 Definition of Done for One Game`);
  emit(``);
  emit(`- [ ] Playable intro â†’ run â†’ result without console errors.`);
  emit(`- [ ] All 8 levels reachable and tuned.`);
  emit(`- [ ] Best score, stars and mastery persist.`);
  emit(`- [ ] Telemetry emits ArcadeOutcome.`);
  emit(`- [ ] All acceptance tests below pass.`);
  emit(`- [ ] Performance budget met.`);
  emit(`- [ ] Accessibility checklist passed.`);
  emit(`- [ ] Localised en + hi.`);
  emit(`- [ ] Reflection card authored and translated.`);
  emit(`- [ ] README and manifest complete.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 18 */
  emit(`## 18. AI Build Protocol`);
  emit(``);
  emit(`### 18.1 Order of Work`);
  emit(``);
  emit(`1. Read the universe chapter and game sheet completely.`);
  emit(`2. Write or update \`manifest.ts\` + \`config.ts\` with the level table.`);
  emit(`3. Build \`sim.ts\` first â€” pure, deterministic, tested with a stub renderer.`);
  emit(`4. Build \`render.ts\` using only universe palette tokens.`);
  emit(`5. Wire \`index.tsx\` into the shell; handle pause/resume and reduced motion.`);
  emit(`6. Add telemetry and the ReflectionCard copy.`);
  emit(`7. Run the acceptance tests one by one and paste results.`);
  emit(``);
  emit(`### 18.2 Prompt Template for an AI Coder`);
  emit(``);
  emit(`\`\`\``);
  emit(`Implement <GAME NAME> (ID <id>) from docs/ARCADE_300_PRD.md section 21.<n>.`);
  emit(`Universe: <universe>. Mode: <mode>. Curve: <curve>.`);
  emit(`Follow the kernel contract in section 6.2.`);
  emit(`Deliver: manifest.ts, config.ts, sim.ts, render.ts, index.tsx, content.ts, telemetry.ts, tests.`);
  emit(`Do not invent mechanics outside this spec. Do not use images; draw with canvas or CSS tokens.`);
  emit(`All copy must use locale keys. No network calls.`);
  emit(`Run the definition of done checklist and report pass/fail for each line.`);
  emit(`\`\`\``);
  emit(``);
  emit(`### 18.3 Forbidden Shortcuts`);
  emit(``);
  emit(`- No reskinning a previous game and renaming it.`);
  emit(`- No placeholder shapes or TODO copy.`);
  emit(`- No skipping acceptance tests.`);
  emit(`- No new dependencies without architecture review.`);
  emit(``);
  emit(`---`);
  emit(``);

  /* 19 */
  emit(`## 19. Delivery Roadmap â€” 12 Waves`);
  emit(``);
  emit(`Each wave ships one universe (25 games) + kernel slices.`);
  emit(``);
  emit(`| Wave | Universe | Games | Deliverables | Exit gate |`);
  emit(`|---|---|---|---|---|`);
  ALL.forEach((u, i) => emit(`| ${i + 1} | ${u.name} | 25 | Universe pack + constellation meta | All 25 pass DoD |`));
  emit(``);
  emit(`Waves 0â€“1 also deliver: kernel, StarMap, RunScreen, ReflectionCard, progress store, telemetry schema, accessibility audit harness.`);
  emit(``);
  emit(`---`);
  emit(``);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ game spec â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
let sectionNo = 0;
function gameSpec(g, ui, gi) {
  sectionNo += 1;
  const curve = CURVES[g.curve] || CURVES.speed;
  const h = (g.number * 2654435761) >>> 0;
  const patience = ["softening", "breath-led", "rhythm-led", "stillness-led"][h % 4];
  const p1 = ["score", "flow", "clarity", "warmth"][h % 4];
  const p2 = ["precision", "calm", "depth", "courage"][(h >>> 3) % 4];
  const modeLen = g.mode === "short" ? "2â€“8 min" : g.mode === "medium" ? "10â€“20 min" : "20â€“45 min";
  const difficulty = 1 + (h % 5);
  const lessons = uniq([
    g.twist,
    "Let the rhythm carry you rather than forcing the outcome.",
    "Widen your attention before you sharpen it.",
    "Sensing precedes action; wait for the signal.",
    "Effort is useful only when it is soft.",
  ], 5);

  emit(``);
  emit(`### 21.${sectionNo} ${g.name}`);
  emit(``);
  emit(`> **Game ID:** \`${g.id}\` Â· **Number:** ${g.number} Â· **Universe:** ${g.universeName} Â· **Mode:** ${g.mode} (${modeLen}) Â· **Curve:** ${g.curve}`);
  emit(``);
  emit(`**Verb:** ${g.verb} Â· **Curve:** ${g.curve} (${curve.param}) Â· **Difficulty:** ${difficulty}/5 Â· **Structure:** ${{ short: "1â€“5 rounds", medium: "3 acts Ã— 2â€“4 rounds", deep: "5 acts with narrative beats" }[g.mode]} Â· **Offline:** yes`);
  emit(``);
  emit(`#### Fantasy & Emotional Promise`);
  emit(``);
  emit(g.fantasy + ".");
  emit(``);
  emit(`The player should leave with a sense of **${p1}**; the session should train **${p2}** without naming it.`);
  emit(``);
  emit(`The atmosphere is ${g.universeName}'s: ${ALL[ui].palette}. Sound: ${ALL[ui].sound}.`);
  emit(``);
  emit(`#### The Hook â€” First 30 Seconds`);
  emit(``);
  emit(`- **0â€“3s:** title card appears over a single living object from the scene; one line of fantasy copy.`);
  emit(`- **3â€“8s:** first interaction is taught by architecture â€” a soft pulsing affordance invites the first touch.`);
  emit(`- **8â€“14s:** the first success plays a signature sound and bloom; the core verb is understood.`);
  emit(`- **14â€“30s:** the first escalation introduces the obstacle with one legible variation.`);
  emit(``);
  emit(`#### Core Loop`);
  emit(``);
  emit(`1. **Observe** â€” the game presents ${g.verb.toLowerCase()}.`);
  emit(`2. **Decide** â€” the player reads the current situation and chooses timing or position.`);
  emit(`3. **Act** â€” pointer, keyboard or optional input performs the verb.`);
  emit(`4. **Feedback** â€” the scene responds with light, sound and a clear state change.`);
  emit(`5. **Complicate** â€” ${g.obstacle.toLowerCase()}.`);
  emit(`6. **Master** â€” the player applies the twist: ${g.twist}`);
  emit(`7. **Score** â€” the run accumulates mastery points and stars.`);
  emit(`8. **Reflect** â€” a single insight line connects the mechanic to everyday life.`);
  emit(``);
  emit(`Loop length: 3â€“9 seconds at entry, shrinking to 1.5â€“3 seconds at mastery.`);
  emit(``);
  emit(`#### Mechanics`);
  emit(``);
  emit(`- **Primary mechanic:** ${g.verb}.`);
  emit(`- **Obstacle presentation:** ${g.obstacle}.`);
  emit(`- **Mastery twist:** ${g.twist}.`);
  emit(`- **Escalation axis:** ${curve.param} rises from ${curve.values[0]}${curve.unit} to ${curve.values[7]}${curve.unit}.`);
  emit(`- **Comfort axis:** ${patience} â€” density softens after failures, giving the player room.`);
  emit(`- **Fail state:** ${FAIL_LINES[h % FAIL_LINES.length]}.`);
  emit(`- **Success state:** a readiness chime, a light bloom, and a score pulse.`);
  emit(`- **Session end:** when the level timer reaches zero or the deep run concludes.`);
  emit(``);
  emit(`#### Controls`);
  emit(``);
  emit(`| Platform | Input | Action |`);
  emit(`|---|---|---|`);
  emit(`| Touch | Tap / hold / drag ${g.mechanic ? "" : ""} | ${g.verb} |`);
  emit(`| Mouse | Left click / move | ${g.verb} |`);
  emit(`| Keyboard | Space / Enter / Arrow keys | Start, act, move |`);
  emit(`| Gamepad | A button | Act |`);
  emit(`| Optional | Mic / camera / motion | Enhances ${p1} feedback only |`);
  emit(``);
  emit(`All controls support reduced-motion and one-switch layouts.`);
  emit(``);
  emit(`#### Difficulty & Level Curve`);
  emit(``);
  emit(`| Level | Stage | ${curve.param} | Comfort | Reward |`);
  emit(`|---|---|---|---|---|`);
  curve.values.forEach((v, i) => {
    emit(`| ${i + 1} | ${STAGES[i]} | ${v}${curve.unit} | ${patience}, ${["full", "full", "full", "soft", "soft", "soft", "gentle", "gentle"][i]} | ${REWARDS[(h + i) % REWARDS.length]} |`);
  });
  emit(``);
  emit(`Difficulty band ${difficulty}/5. Each level lasts ${g.mode === "short" ? "35â€“55" : g.mode === "medium" ? "90â€“140" : "180â€“280"} seconds.`);
  emit(``);
  emit(`#### Content & Progression`);
  emit(``);
  emit(`- **Scenes:** ${g.mode === "short" ? 2 : g.mode === "medium" ? 4 : 7} authored scenes, each with one palette shift and one new sound layer.`);
  emit(`- **Delight beats:** at level 3 a ${REWARDS[h % REWARDS.length]}; at level 5 a "the scene breathes" slow zoom; at level 7 a mirrored world variant; at level 8 a closing bloom.`);
  emit(`- **Lore fragments:** ${g.mode === "short" ? 2 : g.mode === "medium" ? 4 : 8} short poetic lines unlocked across levels.`);
  emit(`- **Mastery sign:** the player visibly becomes smoother and better at anticipating ${g.verb.toLowerCase()}; corrections decrease.`);
  emit(`- **Replay hook:** a seed-varied layout and a "one level further" prompt after each run.`);
  emit(``);
  emit(`#### Art Direction`);
  emit(``);
  emit(`- **Palette:** ${ALL[ui].palette}; accent \`${ALL[ui].color}\`. Hero object: one luminous focal element carrying "${g.fantasy.split(" ").slice(0, 6).join(" ")}".`);
  emit(`- **Layers:** deep gradient sky, midground atmosphere, focal play layer, foreground dust.`);
  emit(`- **Motion:** everything eases; glow pulses ${g.mode === "short" ? "0.3â€“0.6 Hz" : "0.15â€“0.35 Hz"}; reduced motion removes drift and particles.`);
  emit(`- **Shapes:** rounded, organic; interactive objects glow; obstacles read by silhouette.`);
  emit(``);
  emit(`#### Sound & Music`);
  emit(``);
  emit(`- **Bed:** ${ALL[ui].sound}, adapted to a ${patience} layer; silence â‰¥ 6 s per run.`);
  emit(`- **Signature SFX:** success in the universe's bell/pluck family; failure is a soft low thud; adaptive drone at levels 4+ and 7+.`);
  emit(`- **Mute-safe:** every audio cue has a visual twin.`);
  emit(``);
  emit(`#### UI / UX`);
  emit(``);
  emit(`- **Intro:** title, one-line fantasy, Begin. No instructions. **HUD:** score, time, one symbol.`);
  emit(`- **Pause / Result:** pause shows Resume and Leave; result shows score, best, stars, ReflectionCard, replay.`);
  emit(`- **Copy:** one metaphor per line, never instructional.`);
  emit(``);
  emit(`#### Telemetry & Evidence`);
  emit(``);
  emit(`| Event | When | Props |`);
  emit(`|---|---|---|`);
  emit(`| arcade_start | Begin pressed | gameId, mode, seed |`);
  emit(`| arcade_level_start | Each level begins | level, curveValue |`);
  emit(`| arcade_success | Core verb succeeds | combo, reactionMs |`);
  emit(`| arcade_miss | Core verb fails | reason |`);
  emit(`| arcade_level_complete | Level ends | score, accuracy |`);
  emit(`| arcade_complete | Run ends | outcome: ArcadeOutcome |`);
  emit(``);
  emit(`Primary evidence dimension: **${["attention_stability", "nervous_system_regulation", "witness_capacity", "interoception", "emotional_coherence", "self_inquiry", "willpower", "cognitive_capacity", "values_in_action", "auditory_rhythm", "imagination", "playfulness_joy"][ui]}**.`);
  emit(``);
  emit(`#### Accessibility`);
  emit(``);
  emit(`- Keyboard and touch parity; 44 px targets; colour-blind safe variant;`);
  emit(`- Reduced-motion with static affordances; sound-off playable with captions;`);
  emit(`- Timing windows adjustable Â±30%; text scalable to 200%.`);
  emit(``);
  emit(`#### Edge Cases & Failure States`);
  emit(``);
  emit(`- Tab blur â†’ auto-pause, resume at the same beat; interruption â†’ soft resume screen.`);
  emit(`- Lag â†’ dt clamped, no teleporting; pointer leaving canvas releases input cleanly.`);
  emit(`- Repeated failures â†’ comfort axis softens with no "you failed" language.`);
  emit(``);
  emit(`#### Acceptance Tests`);
  emit(``);
  emit(`- [ ] First-time user starts playing in under 15 seconds without instructions.`);
  emit(`- [ ] All 8 levels complete with a valid seed; score rises only for ${g.verb.toLowerCase()}.`);
  emit(`- [ ] Best score and three stars persist across reloads.`);
  emit(`- [ ] Pause/resume preserves state; keyboard-only can reach mastery on level 1.`);
  emit(`- [ ] Reduced-motion removes non-essential animation without hiding affordances.`);
  emit(`- [ ] Telemetry emits an ArcadeOutcome matching the schema; no console errors.`);
  emit(``);
  emit(`#### AI Build Brief (prompt-ready)`);
  emit(``);
  emit(`Build **${g.name}** (\`${g.id}\`), a ${g.mode} ${g.universeName} game. Fantasy: ${g.fantasy}.`);
  emit(`Core verb: ${g.verb}. Obstacle: ${g.obstacle}. Twist: ${g.twist}.`);
  emit(`Curve: ${curve.param} ${curve.values[0]}${curve.unit} â†’ ${curve.values[7]}${curve.unit} across 8 levels.`);
  emit(`Use the kernel GameSim/GameRenderer contract and ${ALL[ui].palette} palette; return the files from Â§6.2.`);
  emit(`No images, no network, no hardcoded English. Report the Definition of Done line by line.`);
  emit(``);
  emit(`#### Definition of Done (this game)`);
  emit(``);
  emit(`- [ ] Sim deterministic; render uses only universe tokens; en + hi copy.`);
  emit(`- [ ] 60 fps on mid-tier mobile; all acceptance tests pass.`);
  emit(``);
  emit(`---`);
  emit(``);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ universe chapters â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function universeChapter(u, ui) {
  emit(`## Universe ${ui + 1} â€” ${u.title}`);
  emit(``);
  emit(`- **ID:** \`${u.id}\``);
  emit(`- **Faculty:** ${u.focus}`);
  emit(`- **Palette:** ${u.palette} (accent \`${u.color}\`)`);
  emit(`- **Sound:** ${u.sound}`);
  emit(`- **Games:** 25 (numbers ${u.games[0].number}â€“${u.games[u.games.length - 1].number})`);
  emit(``);
  emit(`### The World`);
  emit(``);
  emit(`The ${u.name} universe is a coherent place with one visual grammar, one sound family and one philosophy of difficulty. Games share the palette and audio bed; they do not share mechanics. Each game is a distinct room in the same temple.`);
  emit(``);
  emit(`### Design Language`);
  emit(``);
  emit(`| Token | Value |`);
  emit(`|---|---|`);
  emit(`| Primary background | ${u.palette.split("/")[0].trim()} |`);
  emit(`| Accent | ${u.color} |`);
  emit(`| Surface glow | 18% accent, blur 28px |`);
  emit(`| Typography | Light display 300, UI 500 |`);
  emit(`| Motion | ease-out + spring for interactions |`);
  emit(`| SFX family | ${u.sound} |`);
  emit(``);
  emit(`### Shared Grammar`);
  emit(``);
  emit(`- Every ${u.name} game opens with a single focal object and one verb.`);
  emit(`- Every failure ends in softness, never shame.`);
  emit(`- Every run ends with a ReflectionCard tying the mechanic to life.`);
  emit(`- Every game trains ${u.focus.toLowerCase()}.`);
  emit(``);
  emit(`### The 25 Games`);
  emit(``);
  emit(`| # | Game | Mode | Curve | One-line fantasy |`);
  emit(`|---|---|---|---|---|`);
  for (const g of u.games) {
    emit(`| ${g.number} | ${g.name} | ${g.mode} | ${g.curve} | ${g.fantasy} |`);
  }
  emit(``);
  emit(`### Universe Constellation`);
  emit(``);
  emit(`Completing each game lights one star. Completing all 25 unlocks the **${u.name} Siddhi** card â€” a short contemplative text and a permanent subtle visual aura on the StarMap.`);
  emit(``);
  emit(`### Universe Telemetry`);
  emit(``);
  emit(`All 25 games write outcomes to the same evidence dimension. Aggregates are combined with recency weighting to update the user's capability profile after each run.`);
  emit(``);
  emit(`### Universe QA Bar`);
  emit(``);
  emit(`- Palette audited for contrast â‰¥ 4.5:1 on all interactive elements.`);
  emit(`- Audio bed tested at -14 LUFS integrated, peak under -1 dBFS.`);
  emit(`- Every game must be distinguishable from every other ${u.name} game by silhouette and sound within 2 seconds.`);
  emit(`- No two games may share the same 8-level curve and obstacle pattern.`);
  emit(``);
  emit(`---`);
  emit(``);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ write document â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
frontMatter();

emit(`## 20. Game Catalog Index (${TOTAL})`);
emit(``);
emit(`| # | Game | Universe | Mode | Curve | ID |`);
emit(`|---|---|---|---|---|---|`);
ALL.forEach((u) => u.games.forEach((g) => emit(`| ${g.number} | ${g.name} | ${u.name} | ${g.mode} | ${g.curve} | \`${g.id}\` |`)));
emit(``);
emit(`---`);
emit(``);
emit(`## 21. Per-Game Specifications (${TOTAL} games)`);
emit(``);
emit(`Each sheet below is self-contained and can be handed to an AI implementation agent.`);
emit(``);
ALL.forEach((u, ui) => universeChapter(u, ui));
ALL.forEach((u, ui) => u.games.forEach((g, gi) => gameSpec(g, ui, gi)));

/* Appendices */
emit(`## 22. Appendices`);
emit(``);
emit(`### A. Glossary`);
emit(``);
emit(`| Term | Meaning |`);
emit(`|---|---|`);
emit(`| Kernel | Shared deterministic runtime for all 300 games |`);
emit(`| Universe | One of 12 thematic families of 25 games |`);
emit(`| Star | A game's progress marker on the StarMap |`);
emit(`| Siddhi | Meta reward for completing a universe |`);
emit(`| Curve | The one main difficulty axis per game |`);
emit(`| Comfort axis | Softening mechanic applied after failure |`);
emit(`| Mastery sign | Observable skill signal after long play |`);
emit(`| Outcome | The single telemetry record per finished session |`);
emit(`| Reflection card | Post-run insight and optional journal prompt |`);
emit(``);
emit(`### B. Copy Bank â€” Reflection Lines`);
emit(``);
emit(`A generator of reflection lines is included to seed each game's card; editors may replace any line with a bespoke one. Lines use the structure: "<Notice of what happened>. <Invitation to life>."`);
emit(``);
emit(`| Theme | Line |`);
emit(`|---|---|`);
for (const [theme, line] of [
  ["Attention", "You held one thing. How much of life is lost by holding none?"],
  ["Breath", "The breath led and the game followed. What else could lead instead of you?"],
  ["Witness", "You watched without merging. Where else could you be the watcher?"],
  ["Body", "You felt before you acted. The body knew first."],
  ["Heart", "You stayed. That was the strength."],
  ["Self-inquiry", "You looked for the looker and found presence."],
  ["Will", "The vow was kept in the smallest moment."],
  ["Intellect", "The answer was already there when the mind slowed."],
  ["Consequence", "Every choice was a seed. Choose the soil next time."],
  ["Sound", "The rhythm was not in the music. It was in you."],
  ["Dream", "You stayed lucid within the dream. Stay awake in the day."],
  ["Play", "You played. Nothing else was required."],
]) emit(`| ${theme} | ${line} |`);
emit(``);
emit(`### C. Color Token Table`);
emit(``);
emit(`| Token | Hex | Usage |`);
emit(`|---|---|---|`);
emit(`| night-900 | #05060a | App background |`);
emit(`| night-800 | #0b1020 | Card background |`);
emit(`| glass-100 | rgba(255,255,255,0.06) | Surface tint |`);
emit(`| edge-200 | rgba(255,255,255,0.14) | Borders |`);
emit(`| text-900 | rgba(255,255,255,0.92) | Primary text |`);
emit(`| text-500 | rgba(255,255,255,0.55) | Secondary text |`);
ALL.forEach((u, i) => emit(`| ${u.id}-accent | ${u.color} | ${u.name} accent |`));
emit(``);
emit(`### D. Acceptance Test Macro`);
emit(``);
emit(`Every game's checklist expands to the shared macro suite:`);
emit(``);
emit(`1. First-run clarity under 15 seconds.`);
emit(`2. All 8 levels complete with a valid seed.`);
emit(`3. Score monotonic with success events.`);
emit(`4. Persistence survives reload.`);
emit(`5. Pause/resume restores exact state.`);
emit(`6. Keyboard-only completion.`);
emit(`7. Reduced-motion play.`);
emit(`8. Mute play with visual cues.`);
emit(`9. Telemetry schema matches.`);
emit(`10. No console errors.`);
emit(`11. Performance budget.`);
emit(`12. Localisation keys only.`);
emit(`13. Accessibility audit pass.`);
emit(`14. Failure softness check.`);
emit(`15. Reflection card displays once per run.`);
emit(``);
emit(`### E. Wave-by-Wave Checklist`);
emit(``);
ALL.forEach((u, i) => {
  emit(`#### Wave ${i + 1} â€” ${u.name}`);
  emit(``);
  emit(`- [ ] Kernel slice for ${u.id} palette + audio preset`);
  emit(`- [ ] 25 manifests accepted`);
  emit(`- [ ] 25 simulations deterministic`);
  emit(`- [ ] 25 renderers pass palette audit`);
  emit(`- [ ] Constellation meta live`);
  emit(`- [ ] All 25 pass DoD`);
  emit(``);
});
emit(`### F. Final Sign-off`);
emit(``);
emit(`A universe is signed off only when all 25 of its games are: playable offline, accessible, deterministic, telemetry-valid, localised, beautiful, and generous.`);
emit(``);
emit(`*End of Conscious Arcade 300 PRD.*`);

const doc = out.join("\n") + "\n";
fs.mkdirSync("docs/arcade-300", { recursive: true });
fs.writeFileSync("docs/ARCADE_300_PRD.md", doc);

const manifest = ALL.flatMap((u) =>
  u.games.map((g) => ({
    id: g.id, number: g.number, name: g.name, universe: u.id, universeName: u.name,
    mode: g.mode, curve: g.curve, fantasy: g.fantasy, verb: g.verb, obstacle: g.obstacle, twist: g.twist,
  })),
);
fs.writeFileSync("docs/arcade-300/games.json", JSON.stringify(manifest, null, 2));

const lines = doc.split("\n").length;
console.log("Wrote docs/ARCADE_300_PRD.md");
console.log("games:", manifest.length, "universes:", ALL.length);
console.log("lines:", lines, "bytes:", doc.length);



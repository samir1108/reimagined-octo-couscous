/**
 * ConsciousOS Arcade — 120 original micro-games built on 12 mechanics.
 * Every game is a first-class, playable title with its own name, palette,
 * difficulty curve and duration. Rendered by ArcadeGame.tsx.
 */

export type ArcadeMechanic =
  | "aim"
  | "reflex"
  | "sequence"
  | "memory"
  | "rhythm"
  | "dodge"
  | "balance"
  | "breath"
  | "search"
  | "math"
  | "trace"
  | "tap";

export type ArcadeCategory = "focus" | "reflex" | "memory" | "flow" | "calm" | "logic" | "mind";

export interface ArcadeGame {
  id: string;
  number: number;
  name: string;
  oneLine: string;
  mechanic: ArcadeMechanic;
  category: ArcadeCategory;
  difficulty: 1 | 2 | 3 | 4 | 5;
  durationSec: number;
  palette: [string, string, string];
}

export const ARCADE_CATEGORIES: { id: ArcadeCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "focus", label: "Focus" },
  { id: "reflex", label: "Reflex" },
  { id: "memory", label: "Memory" },
  { id: "flow", label: "Flow" },
  { id: "calm", label: "Calm" },
  { id: "logic", label: "Logic" },
  { id: "mind", label: "Mind" },
];

export const MECHANIC_LABEL: Record<ArcadeMechanic, string> = {
  aim: "Aim",
  reflex: "Reflex",
  sequence: "Sequence",
  memory: "Memory",
  rhythm: "Rhythm",
  dodge: "Dodge",
  balance: "Balance",
  breath: "Breath",
  search: "Search",
  math: "Mental Math",
  trace: "Trace",
  tap: "Hold & Release",
};

const MECH_META: Record<ArcadeMechanic, { oneLine: string; category: ArcadeCategory }> = {
  aim: { oneLine: "Strike each drifting light before it fades.", category: "reflex" },
  reflex: { oneLine: "Tap the pulse the instant it appears.", category: "reflex" },
  sequence: { oneLine: "Watch the order. Then repeat it exactly.", category: "memory" },
  memory: { oneLine: "Remember the tiles before they vanish.", category: "memory" },
  rhythm: { oneLine: "Tap as the ring meets the beat.", category: "flow" },
  dodge: { oneLine: "Steer through the storm and collect the light.", category: "focus" },
  balance: { oneLine: "Hold your point inside the drifting circle.", category: "focus" },
  breath: { oneLine: "Breathe with the ring, stay in its glow.", category: "calm" },
  search: { oneLine: "Find the one that differs.", category: "logic" },
  math: { oneLine: "Solve fast. The numbers get bolder.", category: "logic" },
  trace: { oneLine: "Keep your pointer on the moving thread.", category: "focus" },
  tap: { oneLine: "Hold, then release inside the sweet zone.", category: "mind" },
};

const PALETTES: [string, string, string][] = [
  ["#05060f", "#1d4ed8", "#93c5fd"],
  ["#0b0518", "#7c3aed", "#f0abfc"],
  ["#04120c", "#059669", "#a7f3d0"],
  ["#150804", "#ea580c", "#fdba74"],
  ["#0a0f1f", "#0891b2", "#a5f3fc"],
  ["#16040a", "#e11d48", "#fda4af"],
  ["#0c0c12", "#4b5563", "#f3f4f6"],
  ["#0f0a04", "#ca8a04", "#fde68a"],
  ["#050a14", "#2563eb", "#e0e7ff"],
  ["#0b0410", "#db2777", "#fbcfe8"],
  ["#03130f", "#0d9488", "#99f6e4"],
  ["#110c04", "#b45309", "#fcd34d"],
  ["#080a1c", "#4f46e5", "#c7d2fe"],
  ["#10040b", "#9f1239", "#fecdd3"],
  ["#061007", "#16a34a", "#bbf7d0"],
];

const NAMES: Record<ArcadeMechanic, string[]> = {
  aim: [
    "Comet Thread", "Orbit Pin", "Prism Aim", "Solar Dart", "Koi Pool",
    "Needle Gate", "Star Loom", "Temple Aim", "Dawn Arrow", "Lotus Crosshair",
  ],
  reflex: [
    "Spark Catch", "Lightning Clap", "Moth & Flame", "Firefly Jar", "Drums of Now",
    "Signal Bloom", "Quick Lotus", "Flash Petal", "Thunder Seed", "Mirror Snap",
    "Candle Snap", "Zen Hand",
  ],
  sequence: [
    "Sanskrit Echo", "Star Pattern", "Bead Sequence", "Temple Steps", "Koi Trail",
    "Mantra Chain", "Light Code", "Chakra Ladder", "Ripple Order", "Guru's Tap",
  ],
  memory: [
    "Palace Rooms", "Lotus Deck", "Chakra Memory", "Stone Ring", "Moon Tiles",
    "Sage's Map", "Star Vault", "Forest Path", "Temple Windows", "Mantra Pairs",
  ],
  rhythm: [
    "Dhol Pulse", "Heart Meter", "Tabla Bounce", "Breath Beat", "Kirtan Loop",
    "Moon Tempo", "River Cadence", "Bell Cycle", "Trance Step", "Sacred Clock",
  ],
  dodge: [
    "Meteor Walk", "Samsara Run", "Serpent Slalom", "Monsoon Dodge", "Karma Drift",
    "Void Skater", "Cosmic Crossing", "Wild Bloom", "Firefly Escape", "Ripple Rider",
  ],
  balance: [
    "Breath Pendulum", "Temple Scale", "Calm Compass", "Lagoon Float", "Moon Balance",
    "Nadi Bridge", "Twin Flame", "Silence Wire", "Still Water", "Prana Gyro",
  ],
  breath: [
    "Lotus Bloom", "Ocean Lungs", "Soma Wave", "Anulom Circle", "Dawn Breathe",
    "Prana Tide", "Temple Breath", "Cloud Ribbon", "Slow Exhale", "Pulse Star",
  ],
  search: [
    "Odd Koi", "Find the Flame", "Twin Ripples", "Hidden Om", "Kaleido Eye",
    "Mantra Scan", "Star Finder", "Lotus Hunter", "Silent Bell", "Mirror Search",
  ],
  math: [
    "Vedic Count", "Star Sums", "Bead Math", "Rune Balance",
    "Cosmic Count", "Temple Tally", "Quick Zero", "Pattern Sums",
  ],
  trace: [
    "Nadi Flow", "Serpent Path", "River Thread", "Lotus Line", "Galaxy Thread",
    "Chakra Current", "Moon Ribbon", "Yoga Path", "Cloud River", "Starlight Trail",
  ],
  tap: [
    "Mantra Meter", "Japa Count", "Synchronous Tap", "Slow Hand", "Breath Tap",
    "Stone Beat", "Pulse Knot", "Zen Timing", "Hold & Release", "Rhythm Drops",
  ],
};

const MECH_DURATION: Record<ArcadeMechanic, number> = {
  aim: 40, reflex: 30, sequence: 45, memory: 45, rhythm: 40, dodge: 45,
  balance: 40, breath: 50, search: 40, math: 40, trace: 35, tap: 40,
};

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function build(): ArcadeGame[] {
  const out: ArcadeGame[] = [];
  let n = 0;
  (Object.keys(NAMES) as ArcadeMechanic[]).forEach((mechanic) => {
    NAMES[mechanic].forEach((name, i) => {
      n += 1;
      const difficulty = (((i + n) % 5) + 1) as 1 | 2 | 3 | 4 | 5;
      out.push({
        id: `arcade-${slug(name)}`,
        number: n,
        name,
        oneLine: MECH_META[mechanic].oneLine,
        mechanic,
        category: MECH_META[mechanic].category,
        difficulty,
        durationSec: MECH_DURATION[mechanic] + ((i % 3) - 1) * 5,
        palette: PALETTES[(n + i * 3) % PALETTES.length],
      });
    });
  });
  return out;
}

export const ARCADE_GAMES: ArcadeGame[] = build();

const BY_ID = new Map(ARCADE_GAMES.map((g) => [g.id, g]));

export function getArcadeGame(id: string): ArcadeGame | undefined {
  return BY_ID.get(id);
}

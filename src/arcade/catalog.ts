import manifest from "./games.json";

export interface ArcadeGame {
  id: string;
  number: number;
  name: string;
  universe: string;
  universeName: string;
  mode: "short" | "medium" | "deep";
  curve: string;
  fantasy: string;
  verb: string;
  obstacle: string;
  twist: string;
}

export interface ArcadeUniverse {
  id: string;
  name: string;
  faculty: string;
  color: string;
}

export const UNIVERSES: ArcadeUniverse[] = [
  { id: "drishti", name: "Drishti", faculty: "Attention & focus", color: "#6ea8ff" },
  { id: "prana", name: "Prana", faculty: "Breath & calm", color: "#34d399" },
  { id: "sakshi", name: "Sakshi", faculty: "Witness", color: "#a78bfa" },
  { id: "deha", name: "Deha", faculty: "Body & sensing", color: "#fbbf24" },
  { id: "hridaya", name: "Hridaya", faculty: "Heart & emotion", color: "#f472b6" },
  { id: "atma", name: "Atma-Vichara", faculty: "Self-inquiry", color: "#fcd34d" },
  { id: "sankalpa", name: "Sankalpa", faculty: "Willpower", color: "#fb923c" },
  { id: "buddhi", name: "Buddhi", faculty: "Logic & strategy", color: "#22d3ee" },
  { id: "karma", name: "Karma", faculty: "Consequence", color: "#4ade80" },
  { id: "rasa", name: "Rasa", faculty: "Sound & rhythm", color: "#e879f9" },
  { id: "swapna", name: "Swapna", faculty: "Dream & imagination", color: "#c084fc" },
  { id: "lila", name: "Lila", faculty: "Play", color: "#f9a8d4" },
  { id: "smriti", name: "Smriti", faculty: "Memory & recall", color: "#93c5fd" },
  { id: "pratyahara", name: "Pratyahara", faculty: "Sense withdrawal", color: "#a8a29e" },
  { id: "dhyana", name: "Dhyana", faculty: "Absorption & flow", color: "#fde68a" },
  { id: "viveka", name: "Viveka", faculty: "Discernment", color: "#facc15" },
  { id: "vairagya", name: "Vairagya", faculty: "Letting go", color: "#bae6fd" },
  { id: "titiksha", name: "Titiksha", faculty: "Equanimity", color: "#f97316" },
];

export const ALL_GAMES: ArcadeGame[] = manifest as ArcadeGame[];

export const GAMES_BY_UNIVERSE: Record<string, ArcadeGame[]> = {};
for (const g of ALL_GAMES) {
  (GAMES_BY_UNIVERSE[g.universe] ||= []).push(g);
}

export const UNIVERSE_BY_ID: Record<string, ArcadeUniverse> = Object.fromEntries(
  UNIVERSES.map((u) => [u.id, u]),
);

export function getArcadeGame(id: string): ArcadeGame | undefined {
  return ALL_GAMES.find((g) => g.id === id);
}

export function gameSlugId(number: number, name: string): string {
  const s = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `arcade-${String(number).padStart(3, "0")}-${s}`;
}

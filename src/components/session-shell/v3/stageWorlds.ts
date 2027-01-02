/**
 * stageWorlds — which 3D world a threshold is staged in.
 *
 * A session is a sequence of frameworks (step kinds / practice families). Every
 * framework gets its own weather: a registered Three.js world from the ambient
 * registry. Two sittings of the same kind may land in different worlds (seeded
 * by the session id) so the room never reads as a template, while a reload of
 * the same sitting always restores the same world.
 *
 * Pure and dependency-free (except the registry check) so the mapping is
 * testable without a GPU.
 */

import { has3DScene } from "@/components/ambient/three/registry";
import type { StepKind } from "@/lib/session-shell/types";

const KIND_WORLDS: Partial<Record<StepKind, string[]>> = {
  breathwork: ["borealis", "aurora", "auroralake", "cloudsea", "mist"],
  silent_sit: ["zen", "moonlake", "voidpulse", "twilight", "dusk"],
  witness: ["kaleidoscope", "tidepool", "prism", "crystal"],
  noticing: ["rain", "snow", "windmills", "puddle"],
  body_scan: ["cave", "canyon", "onsen", "glowtide"],
  yoga_asana: ["kailash", "garden", "bamboo"],
  stretching: ["bamboo", "forest", "meadow"],
  movement: ["meadow", "forest", "windmills", "dunes"],
  walking: ["bamboo", "forest", "garden", "dunes"],
  tai_chi: ["bamboo", "zen", "mist"],
  balance: ["kites", "floatingislands", "cloudsea"],
  journal: ["lanterns", "teahouse", "gardenlight", "vinyl"],
  free_write: ["lanterns", "teahouse", "vinyl"],
  gratitude: ["sunflowers", "meadow", "gardenlight"],
  loving_kindness: ["anahata", "infiniteflower", "sakura"],
  forgiveness: ["glowtide", "mist", "sakura"],
  sound_bath: ["chimes", "vinyl", "synth", "rain"],
  mantra: ["mandala", "sriyantra", "chimes"],
  affirmation: ["starfall", "stardust", "lanterns"],
  visualization: ["nebula", "dreamarchitecture", "floatingislands", "nebuladream"],
  contemplation: ["abyss", "cosmicvoid", "milkywayocean"],
  "wisdom-read": ["nalanda", "takshashila", "gurukulforest", "fractaltemple"],
  scripture: ["nalanda", "takshashila", "ramayodhya", "vrindavan"],
  reflection: ["moonlake", "twilight", "milkywayocean", "milkywayocean"],
  "micro-act": ["lanterns", "harbor", "city"],
  plan: ["lighthouse", "harbor", "twilight"],
  "guide-chat": ["teahouse", "twilight", "gardenlight"],
  "temple-chat": ["fractaltemple", "vrindavan", "vaikunth"],
  practice: ["aurora", "meadow", "zen", "cave", "nalanda"],
};

const FAMILY_WORLDS: Record<string, string[]> = {
  stillness: ["zen", "moonlake", "voidpulse"],
  breath: ["borealis", "aurora", "cloudsea"],
  body: ["cave", "canyon", "onsen"],
  heart: ["sunflowers", "meadow", "anahata"],
  mind: ["abyss", "cosmicvoid", "kaleidoscope"],
  shadow: ["abyss", "dusk", "mist"],
  devotion: ["mandala", "sriyantra", "vrindavan"],
  sound: ["chimes", "vinyl", "synth"],
  movement: ["meadow", "forest", "dunes"],
  energy: ["kundalini", "sahasrara", "emberfield"],
  nature: ["forest", "bamboo", "garden"],
  focus: ["lighthouse", "crystal", "prism"],
  sleep: ["moonlake", "dusk", "twilight"],
  integration: ["milkywayocean", "glowtide", "twilight"],
  relational: ["sakura", "lanterns", "harbor"],
  challenge: ["storm", "canyon", "lava"],
};

const FALLBACK_WORLDS = [
  "aurora",
  "moonlake",
  "zen",
  "nebula",
  "forest",
  "mandala",
  "cloudsea",
  "twilight",
];

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function usable(candidates: string[] | undefined): string[] | null {
  if (!candidates) return null;
  const valid = candidates.filter((id) => has3DScene(id));
  return valid.length ? valid : null;
}

export interface WorldInput {
  kind?: StepKind;
  family?: string | null;
  /** Stable per-step seed (session id + step index). */
  seed?: string;
}

/**
 * Deterministic world for a threshold. Family leads when the step is a
 * `practice`; the kind leads for everything else.
 */
export function worldForStep({ kind, family, seed = "sitting" }: WorldInput): string {
  const key = String(family ?? "").trim().toLowerCase();
  const byFamily = kind === "practice" ? usable(FAMILY_WORLDS[key]) : null;
  const byKind = usable(kind ? KIND_WORLDS[kind] : undefined);
  const pool = byFamily ?? byKind ?? usable(FAMILY_WORLDS[key]) ?? FALLBACK_WORLDS;
  return pool[hash(`${seed}:${kind ?? "none"}:${key}`) % pool.length];
}

/** Every world a kind can land in — the composer can seed variety with this. */
export function worldsForKind(kind: StepKind): string[] {
  return usable(KIND_WORLDS[kind]) ?? FALLBACK_WORLDS;
}

/**
 * genome.ts — a Session Genome is one human-in-a-moment, as data.
 *
 * The plan: finite primitives → infinite sessions. A genome is the compact
 * description of one sitting that the composer expands:
 *
 *   state  (band × observation × self-inquiry × domain × gate × energy × minutes)
 *   theme  (loop | universe | pathLevel | day)
 *   shape  (mode × step count × arc chain)
 *   seed   (deterministic id)
 *
 * Same genome → same plan. Different context → different genome → different plan.
 * The genome never invents content: it maps onto the existing composer
 * (composeSessionDraft) so every genome rides the same arc / engine / widget /
 * skeleton pipeline the rest of the app already trusts.
 */

import { composeSessionDraft, validateDraft, type SessionDraft, type SessionInput } from "@/lib/session/compose";
import { MODE_CAP, SESSION_FRAMEWORKS, type SessionFramework } from "@/lib/session-shell/frameworks";
import type { SessionMode } from "@/lib/session-shell/types";
import { getLoopById } from "@/data/loops";
import { roleForPhase, type SlotRole } from "@/lib/session/compose";

export type GenomeGate = "morning" | "midday" | "evening" | "night" | "any";
export type GenomeEnergy = "low" | "medium" | "high";
export type GenomeDomain =
  | "work"
  | "relationship"
  | "health"
  | "growth"
  | "family"
  | "money"
  | "creativity"
  | "spirit";

export const GENOME_GATES: GenomeGate[] = ["morning", "midday", "evening", "night", "any"];
export const GENOME_ENERGIES: GenomeEnergy[] = ["low", "medium", "high"];
export const GENOME_DOMAINS: GenomeDomain[] = [
  "work",
  "relationship",
  "health",
  "growth",
  "family",
  "money",
  "creativity",
  "spirit",
];
/** The six minute windows a genome can sit in. */
export const GENOME_MINUTES = [5, 10, 15, 20, 30, 45] as const;
export const GENOME_MODES: SessionMode[] = ["single", "sequence", "open"];

export interface GenomeState {
  /** Developmental band 0..10 (Band Guidebook). */
  band: number;
  /** Observation ladder 1..7. */
  observationLevel: number;
  /** Self-inquiry level 1..7. */
  selfInquiryLevel: number;
  domain: GenomeDomain;
  gate: GenomeGate;
  energy: GenomeEnergy;
  minutes: number;
}

export type GenomeTheme =
  | { kind: "loop"; id: string; label: string }
  | { kind: "universe"; id: string; label: string }
  | { kind: "pathLevel"; id: string; label: string; pathSlug: string; level: number }
  | { kind: "day"; id: string; label: string; day: number };

export interface SessionGenome {
  version: 1;
  id: string;
  state: GenomeState;
  theme: GenomeTheme;
  mode: SessionMode;
  steps: number;
  arcChain: SlotRole[];
  intent: string;
  seed: string;
}

function fnv(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hex(text: string): string {
  return fnv(text).toString(16).padStart(8, "0");
}

/** Deterministic intent text from the theme — the language the decider reads. */
export function themeIntent(theme: GenomeTheme, state: GenomeState): string {
  switch (theme.kind) {
    case "loop": {
      const loop = getLoopById(theme.id);
      return loop ? `${loop.name}: ${loop.description}` : theme.label;
    }
    case "universe":
      return `${theme.label} — ${state.domain}`;
    case "pathLevel":
      return `${theme.label} (${theme.pathSlug} level ${theme.level})`;
    case "day":
      return `Day ${theme.day}: ${theme.label}`;
  }
}

/** Arc chain for a genome: how the sitting opens, works, and closes. */
export function arcChainFor(state: GenomeState, mode: SessionMode): SlotRole[] {
  if (mode === "single") return ["arrive"];
  const depth = state.observationLevel + state.selfInquiryLevel;
  if (mode === "open") return ["arrive", "explore", "practice", "explore", "practice", "integrate"];
  if (depth >= 9) return ["arrive", "settle", "explore", "practice", "express", "integrate"];
  if (depth <= 4) return ["arrive", "settle", "practice", "integrate"];
  return ["arrive", "explore", "practice", "integrate"];
}

/** Default mode and step count from the time the reader offered. */
export function shapeFor(minutes: number, mode?: SessionMode): { mode: SessionMode; steps: number } {
  const chosen: SessionMode = mode ?? (minutes <= 7 ? "single" : minutes >= 30 ? "open" : "sequence");
  const cap = MODE_CAP[chosen];
  const desired =
    chosen === "single"
      ? 1
      : chosen === "open"
        ? Math.round(minutes / 3)
        : Math.round(minutes / 4);
  const steps = Math.max(cap.min, Math.min(cap.max, desired));
  return { mode: chosen, steps };
}

export interface BuildGenomeInput {
  state: GenomeState;
  theme: GenomeTheme;
  mode?: SessionMode;
  steps?: number;
}

/** Build a deterministic genome from state + theme (+ optional shape override). */
export function buildGenome(input: BuildGenomeInput): SessionGenome {
  const { state, theme } = input;
  const shaped = shapeFor(state.minutes, input.mode);
  const mode = shaped.mode;
  const cap = MODE_CAP[mode];
  const steps = Math.max(
    cap.min,
    Math.min(cap.max, input.steps ?? shaped.steps),
  );
  const seed = [
    state.band,
    state.observationLevel,
    state.selfInquiryLevel,
    state.domain,
    state.gate,
    state.energy,
    state.minutes,
    `${theme.kind}:${theme.id}`,
    mode,
  ].join("|");

  return {
    version: 1,
    id: `g_${hex(seed)}`,
    state,
    theme,
    mode,
    steps,
    arcChain: arcChainFor(state, mode),
    intent: themeIntent(theme, state),
    seed,
  };
}

/** Map a domain onto the tag vocabulary the expanded frameworks speak. */
const DOMAIN_TAGS: Record<GenomeDomain, string[]> = {
  work: ["work", "focus", "productivity"],
  relationship: ["relationship", "connection"],
  health: ["body", "health", "somatic"],
  growth: ["learning", "growth", "integration"],
  family: ["family", "relationship"],
  money: ["purpose", "decision", "work"],
  creativity: ["creativity", "stuck", "art"],
  spirit: ["devotion", "inquiry", "spiritual", "awareness"],
};

/** A framework is arc-legal only if its phases open softly and close. */
function arcShaped(f: SessionFramework): boolean {
  const first = roleForPhase(f.phases[0]);
  const last = roleForPhase(f.phases[f.phases.length - 1]);
  return (first === "arrive" || first === "settle") && (last === "integrate" || last === "settle");
}

/** Pick a framework that fits the genome's mode, domain, gate and energy. */
export function frameworkForGenome(genome: SessionGenome): SessionFramework | undefined {
  const { mode, state } = genome;
  const byMode = SESSION_FRAMEWORKS.filter((f) => !f.groundingOnly && f.mode === mode);
  const candidates = byMode.filter(arcShaped);
  if (candidates.length === 0) return undefined;
  const alias = DOMAIN_TAGS[state.domain] ?? [];
  const tagHit = candidates.find((f) => (f.tags ?? []).some((t) => alias.includes(t)));
  const gate = state.gate === "any" ? undefined : state.gate;
  const gateFit = (f: SessionFramework) => !gate || !f.gates || f.gates.includes(gate);
  if (tagHit && gateFit(tagHit)) return tagHit;
  return (
    candidates.find((f) => gateFit(f) && (!f.energy || f.energy.includes(state.energy))) ??
    candidates.find(gateFit) ??
    candidates[0]
  );
}

/** The SessionInput the existing composer expects for this genome. */
export function genomeToSessionInput(genome: SessionGenome): SessionInput {
  const framework = frameworkForGenome(genome);
  return {
    intent: genome.intent,
    gate: genome.state.gate === "any" ? undefined : genome.state.gate,
    energy: genome.state.energy,
    minutes: genome.state.minutes,
    mode: genome.mode,
    steps: genome.steps,
    universe: genome.theme.kind === "universe" ? genome.theme.id : null,
    framework: framework?.id ?? null,
    phases: framework?.phases ?? null,
    engines: framework?.engines ?? null,
    seed: genome.seed,
  };
}

/** Expand a genome through the existing composer into a full draft. */
export function composeGenome(genome: SessionGenome): SessionDraft {
  return composeSessionDraft(genomeToSessionInput(genome));
}

/** Compose + validate in one call. */
export function validateGenome(genome: SessionGenome): ReturnType<typeof validateDraft> {
  const input = genomeToSessionInput(genome);
  return validateDraft(composeSessionDraft(input), input);
}

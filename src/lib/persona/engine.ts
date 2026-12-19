/**
 * Persona Engine — turn "a software engineer" into one SessionIntent.
 *
 * A persona is a seed, not a cage. Given a PersonaSeed and a little context
 * (gate, energy, minutes, date), this module resolves:
 *
 *   persona → domain + loop (from the 650-loop catalog) + path + path level
 *           → one SessionIntent the decider and genome composer can consume.
 *
 * Deterministic: same persona + same date + same gate = same intent.
 */

import { LOOPS, getLoopById, type LoopDefinition } from "@/data/loops";
import { EXPERIENCE_PATHS } from "@/data/experiencePaths";
import {
  PERSONA_SEEDS,
  getPersona,
  topDomain,
  type PersonaDomain,
  type PersonaGate,
  type PersonaPathSlug,
  type PersonaSeed,
} from "./personas";

export interface PersonaContext {
  gate?: string;
  energy?: string;
  minutes?: number;
  /** yyyy-mm-dd; defaults to today. */
  date?: string;
}

export interface PersonaIntent {
  personaId: string;
  label: string;
  domain: PersonaDomain;
  loop: LoopDefinition;
  observationLevel: number;
  selfInquiryLevel: number;
  pathSlug: PersonaPathSlug;
  pathLevel: number;
  gate: string;
  energy: "low" | "medium" | "high";
  minutes: number;
  /** The exact text the decider and composer read as intent. */
  intentText: string;
}

const GATES: PersonaGate[] = ["morning", "midday", "evening", "night"];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Loops the persona's role commonly runs, or the catalog head as a fallback. */
export function loopsForPersona(persona: PersonaSeed): LoopDefinition[] {
  const cats = new Set(persona.loopCategories);
  const matched = LOOPS.filter((loop) => cats.has(String(loop.category)));
  return matched.length > 0 ? matched : LOOPS.slice(0, 12);
}

/** Deterministic loop pick for the persona on this day/gate. */
export function pickLoopForPersona(persona: PersonaSeed, seed = ""): LoopDefinition {
  const pool = loopsForPersona(persona);
  return pool[hash(`${persona.id}|${seed}`) % pool.length];
}

/** Resolve a path level (1..6) for the persona's preferred path. */
export function pathLevelFor(
  persona: PersonaSeed,
  pathSlug: PersonaPathSlug,
  level?: number,
): { pathSlug: PersonaPathSlug; pathLevel: number; title: string } {
  const path = EXPERIENCE_PATHS.find((p) => p.slug === pathSlug) ?? EXPERIENCE_PATHS[0];
  const levels = path.levels ?? [];
  const wanted = level ?? Math.min(levels.length || 1, Math.max(1, Math.ceil(persona.selfInquiryLevel / 2)));
  const chosen = levels[wanted - 1] ?? levels[0];
  return { pathSlug: path.slug as PersonaPathSlug, pathLevel: chosen?.level ?? wanted, title: chosen?.title ?? path.name };
}

function normalizeEnergy(value: string | undefined): "low" | "medium" | "high" {
  const v = (value ?? "").toLowerCase();
  if (v === "low" || v === "medium" || v === "high") return v;
  return "medium";
}

/** Build one SessionIntent from a persona (or persona id) and context. */
export function personaIntent(personaOrId: PersonaSeed | string, ctx: PersonaContext = {}): PersonaIntent {
  const persona =
    typeof personaOrId === "string" ? (getPersona(personaOrId) ?? PERSONA_SEEDS[0]) : personaOrId;
  const date = ctx.date ?? new Date().toISOString().slice(0, 10);
  const seed = `${persona.id}|${date}|${ctx.gate ?? ""}`;
  const gate: string = ctx.gate ?? persona.gates[hash(seed) % persona.gates.length];
  const energy = normalizeEnergy(ctx.energy);
  const minutes = Math.max(1, Math.round(ctx.minutes ?? persona.typicalMinutes));
  const domain = topDomain(persona);
  const loop = pickLoopForPersona(persona, `${date}|${gate}`);
  const pathSlug = persona.paths[0];
  const { pathLevel } = pathLevelFor(persona, pathSlug);
  const intentText = `${loop.name}: ${loop.description}`;

  return {
    personaId: persona.id,
    label: persona.label,
    domain,
    loop,
    observationLevel: persona.observationLevel,
    selfInquiryLevel: persona.selfInquiryLevel,
    pathSlug,
    pathLevel,
    gate,
    energy,
    minutes,
    intentText,
  };
}

/** Every persona's intent for a day — useful for testing and previews. */
export function allPersonaIntents(date?: string): PersonaIntent[] {
  return PERSONA_SEEDS.map((persona) => personaIntent(persona, { date }));
}

/** Lookup verification helper for the genome layer. */
export function resolveLoop(id: string): LoopDefinition | undefined {
  return getLoopById(id);
}

export const PERSONA_GATES = GATES;

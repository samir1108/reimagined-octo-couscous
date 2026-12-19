/**
 * wire.ts — the live bridge from the reader's context to a SessionGenome (E4).
 *
 * Two entry points:
 *   genomeFromContext(ctx)   — any reader, from intent + gate + energy + minutes
 *                              + the Twin's development profile
 *   genomeFromPersona(id, ctx) — a role seed (e.g. software_engineer) →
 *                              personaIntent → genome with a loop theme
 *
 * The genome is deterministic for the same context/date. It is a lens, not a
 * cage: the genome supplies intent/theme/depth; the decider still owns safety
 * and the composer still owns the final shape.
 */

import { LOOPS, type LoopDefinition } from "@/data/loops";
import { UNIVERSES } from "@/lib/session/library/universes";
import { personaIntent } from "@/lib/persona/engine";
import {
  buildGenome,
  type GenomeDomain,
  type GenomeEnergy,
  type GenomeGate,
  type GenomeTheme,
  type SessionGenome,
} from "./genome";

export interface GenomeContextInput {
  intent?: string | null;
  gate?: string | null;
  energy?: string | null;
  minutes?: number | null;
  /** From BrainHint.development (or any caller that knows it). */
  band?: number | null;
  observationLevel?: number | null;
  selfInquiryLevel?: number | null;
  personaId?: string | null;
  date?: string;
}

const DOMAIN_RULES: Array<[GenomeDomain, RegExp]> = [
  ["family", /\b(family|parent|parenting|child|children|mother|father|sibling|newborn|baby)\b/i],
  ["work", /\b(work|job|career|office|boss|deadline|colleague|meeting|project|productiv\w*)\b/i],
  ["creativity", /\b(creativ\w*|art|artist|write|writing|idea|ideas)\b/i],
  ["money", /\b(money|finance|financial|debt|salary|loan|savings|scarcity)\b/i],
  ["spirit", /\b(spirit\w*|devotion\w*|prayer|god|soul|meaning|purpose|awaren\w*|inquiry|meditat\w*)\b/i],
  ["relationship", /\b(relationship\w*|partner|friend\w*|marriage|conflict|conversation|lonely|loneliness)\b/i],
  ["health", /\b(health|body|sleep|insomnia|pain|tired|energy|breath\w*|sick|ill)\b/i],
];

const DOMAIN_UNIVERSE: Record<GenomeDomain, string> = {
  work: "focus",
  relationship: "relationship",
  health: "body",
  growth: "integration",
  family: "relationship",
  money: "money",
  creativity: "creativity",
  spirit: "consciousness",
};

const GENOME_GATE_SET = new Set(["morning", "midday", "evening", "night", "any"]);

function normalizeGate(value: string | null | undefined): GenomeGate {
  const v = (value ?? "").toLowerCase();
  return GENOME_GATE_SET.has(v) ? (v as GenomeGate) : "any";
}

function normalizeEnergy(value: string | null | undefined): GenomeEnergy {
  const v = (value ?? "").toLowerCase();
  return v === "low" || v === "high" ? v : "medium";
}

function intOr(value: number | null | undefined, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/** Which life domain the reader's own words point at. Defaults to growth. */
export function domainFromIntent(intent: string): GenomeDomain {
  const text = (intent ?? "").toLowerCase();
  for (const [domain, pattern] of DOMAIN_RULES) {
    if (pattern.test(text)) return domain;
  }
  return "growth";
}

/** A loop the reader literally named (name or a keyword ≥ 4 chars). */
export function loopFromIntent(intent: string): LoopDefinition | undefined {
  const text = (intent ?? "").toLowerCase();
  if (text.trim().length < 3) return undefined;
  return LOOPS.find(
    (loop) =>
      text.includes(loop.name.toLowerCase()) ||
      (loop.keywords ?? []).some((k) => k.length >= 4 && text.includes(k.toLowerCase())),
  );
}

function themeFromIntent(intent: string, domain: GenomeDomain): GenomeTheme {
  const loop = loopFromIntent(intent);
  if (loop) return { kind: "loop", id: loop.id, label: loop.name };
  const universe = UNIVERSES.find((u) => u.id === DOMAIN_UNIVERSE[domain]) ?? UNIVERSES[0];
  return {
    kind: "universe",
    id: universe?.id ?? "integration",
    label: universe?.label ?? "Integration",
  };
}

/** Build a deterministic genome for any reader from their context. */
export function genomeFromContext(ctx: GenomeContextInput): SessionGenome {
  const intent = (ctx.intent ?? "").trim();
  const domain = domainFromIntent(intent);
  const state = {
    band: intOr(ctx.band, 0, 10, 4),
    observationLevel: intOr(ctx.observationLevel, 1, 7, 3),
    selfInquiryLevel: intOr(ctx.selfInquiryLevel, 1, 7, 2),
    domain,
    gate: normalizeGate(ctx.gate),
    energy: normalizeEnergy(ctx.energy),
    minutes: intOr(ctx.minutes, 1, 180, 8),
  };
  return buildGenome({ state, theme: themeFromIntent(intent, domain) });
}

/** Build a genome from a persona seed (personaIntent → state → genome). */
export function genomeFromPersona(personaId: string, ctx: GenomeContextInput = {}): SessionGenome {
  const intent = personaIntent(personaId, {
    gate: ctx.gate ?? undefined,
    energy: ctx.energy ?? undefined,
    minutes: ctx.minutes ?? undefined,
    date: ctx.date,
  });
  const state = {
    band: intOr(ctx.band, 0, 10, 4),
    observationLevel: intOr(ctx.observationLevel, 1, 7, intent.observationLevel),
    selfInquiryLevel: intOr(ctx.selfInquiryLevel, 1, 7, intent.selfInquiryLevel),
    domain: intent.domain as GenomeDomain,
    gate: normalizeGate(intent.gate),
    energy: normalizeEnergy(intent.energy),
    minutes: intOr(intent.minutes, 1, 180, 8),
  };
  return buildGenome({
    state,
    theme: { kind: "loop", id: intent.loop.id, label: intent.loop.name },
  });
}

/** One-line description for logging. */
export function describeGenomeInput(genome: SessionGenome): string {
  return `${genome.id} · ${genome.state.domain} · ${genome.theme.kind}:${genome.theme.id} · ${genome.mode}`;
}

/**
 * Bridge between the v2 atomic widgets (192 gesture-sized renderers in
 * widgets-v2) and the v1 session engine (StepWidget + resolveStepWidget).
 *
 * v2 widgets keep their own ids under a `v2:` prefix so they can never
 * collide with the curated catalog, while still flowing through the same
 * seal/telemetry/chooser plumbing as every other practice. A raw v2 id
 * (no prefix) also resolves here, but v1 catalog entries win on ties —
 * the prefix is the explicit opt-in.
 */

import type { WidgetDef, WidgetFamily, WidgetInteraction } from "@/lib/session-shell/widgets-v2/types";
import { WIDGETS, getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import type { StepWidgetDefinition, WidgetEngine, WidgetFamily as SessionFamily } from "./types";

export const V2_PREFIX = "v2:";

/**
 * Which composer engines may offer a v2 widget. Keyed on the widget's
 * interaction shape, not its family, because the composer thinks in engines.
 * The intense breath widgets (hold/CO2/retention) are deliberately absent:
 * they are reachable through the chooser but never auto-composed.
 */
const INTERACTION_ENGINE: Record<WidgetInteraction, WidgetEngine[]> = {
  safety: ["checklist"],
  "check-in": ["selection", "rating"],
  wheel: ["emotion"],
  scale: ["rating"],
  "body-map": ["body_map"],
  breath: ["breath"],
  timer: ["timer"],
  counter: ["observation"],
  write: ["writing"],
  voice: ["writing"],
  select: ["selection"],
  multi: ["checklist"],
  inquiry: ["inquiry"],
  ritual: ["guided"],
  music: ["ambient", "audio"],
  plan: ["checklist", "intention"],
  signal: ["rating"],
  gallery: ["selection"],
  meta: ["selection"],
  summary: ["reflection"],
  insight: ["writing"],
  checklist: ["checklist"],
};

/** v2 ids the composer must never auto-select (intense breath work). */
export const V2_POOL_EXCLUDE = new Set(["breath_hold", "co2_tolerance", "retention_timer"]);
const POOL_EXCLUDE = V2_POOL_EXCLUDE;

const engineWidgetCache = new Map<string, string[]>();

/** Prefixed ids of every v2 widget whose interaction fits one of these engines. */
export function v2WidgetIdsForEngines(engines: readonly string[]): string[] {
  const cacheKey = [...engines].sort().join(",");
  const cached = engineWidgetCache.get(cacheKey);
  if (cached) return cached;
  const want = new Set(engines);
  const ids = WIDGETS.filter(
    (def) =>
      !POOL_EXCLUDE.has(def.id) &&
      (INTERACTION_ENGINE[def.interaction] ?? []).some((engine) => want.has(engine)),
  ).map((def) => `${V2_PREFIX}${def.id}`);
  engineWidgetCache.set(cacheKey, ids);
  return ids;
}

const FAMILY_MAP: Record<WidgetFamily, SessionFamily> = {
  arrival: "stillness",
  breath: "breath",
  attention: "focus",
  body: "body",
  emotion: "heart",
  inquiry: "mind",
  journal: "mind",
  wisdom: "mind",
  devotion: "devotion",
  sound: "sound",
  relational: "relational",
  behavior: "challenge",
  integration: "integration",
  creative: "energy",
  meta: "integration",
  signals: "energy",
  consciousness: "mind",
};

export function v2ToDefinition(def: WidgetDef): StepWidgetDefinition {
  const engineAffinity = (INTERACTION_ENGINE[def.interaction] ?? []).map((engine) => `engine:${engine}`);
  const safety = POOL_EXCLUDE.has(def.id) ? ["breath_hold"] : [];
  return {
    id: `${V2_PREFIX}${def.id}`,
    label: def.name,
    family: FAMILY_MAP[def.family],
    engine: "v2",
    description: def.description ?? def.name,
    durationSeconds: def.seconds,
    intensity: def.intensity as 1 | 2 | 3,
    tags: [
      "v2",
      def.family,
      ...(def.slots ?? []),
      ...engineAffinity,
      ...safety,
      "morning",
      "midday",
      "evening",
      "night",
      "low",
      "medium",
      "high",
    ],
    config: { v2Id: def.id },
    note: def.requires?.length ? `Needs: ${def.requires.join(", ")}.` : undefined,
  };
}

const bridgeCache = new Map<string, StepWidgetDefinition | null>();

/** Strip the optional prefix and resolve a v2 definition, or null. */
export function getV2BridgeDefinition(id: string): StepWidgetDefinition | null {
  const cached = bridgeCache.get(id);
  if (cached !== undefined) return cached;
  const raw = id.startsWith(V2_PREFIX) ? id.slice(V2_PREFIX.length) : id;
  const def = getWidgetDef(raw);
  const resolved = def ? v2ToDefinition(def) : null;
  bridgeCache.set(id, resolved);
  return resolved;
}

let allBridgeDefinitions: StepWidgetDefinition[] | null = null;

/** Every v2 widget, as chooser/resolver-ready definitions (prefixed ids). */
export function listV2BridgeDefinitions(): StepWidgetDefinition[] {
  if (!allBridgeDefinitions) allBridgeDefinitions = WIDGETS.map(v2ToDefinition);
  return allBridgeDefinitions;
}

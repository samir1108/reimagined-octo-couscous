/**
 * The composable session brain — contracts.
 *
 * A sitting is built by engines, not by an LLM. The architect picks an arc,
 * every slot asks the engine that owns it for a step, and each engine returns
 * a fully specified step: a real catalog widget, honest copy, and a duration
 * that adds up to the time the reader actually promised.
 *
 * The AI only ever rewrites this copy. It cannot invent the shape.
 */

import type { WidgetFamily } from "@/lib/session-shell/widgets/types";

/** The job a slot does in the arc. Order matters: arrive opens, integrate closes. */
export type SlotRole =
  | "arrive"
  | "settle"
  | "explore"
  | "practice"
  | "express"
  | "choose"
  | "integrate";

/**
 * The twelve composition engines. Each one is a way of working with the mind,
 * and each maps onto catalog widgets — it is never a renderer itself.
 */
export type StepEngineId =
  | "observation"
  | "inquiry"
  | "reflection"
  | "exploration"
  | "mapping"
  | "simulation"
  | "practice"
  | "dialogue"
  | "learning"
  | "integration"
  | "body"
  | "emotion";

/** Everything an engine is allowed to know about the sitting it is writing for. */
export interface SlotContext {
  /** 0-based position in the final arc. */
  index: number;
  /** How many steps the arc will hold. */
  total: number;
  role: SlotRole;
  /** Seconds this slot may occupy, already distributed from the budget. */
  seconds: number;
  /** The session objective, in the reader's own language where possible. */
  objective: string;
  /** Universe id this arc came from, when the library named one. */
  universe: string | null;
  /** 1 = gentle, 5 = demanding. Caps intensity the engine may reach. */
  intensity: 1 | 2 | 3 | 4 | 5;
  /** Time-of-day gate, when known: morning / midday / evening / night. */
  gate?: string | null;
  /** Self-reported energy, when known: low / medium / high. */
  energy?: string | null;
  /** Crisis / rest-only sittings never hold witnessing or inquiry. */
  groundingOnly: boolean;
  /**
   * Catalog widget engines whose widgets must never be picked for this slot
   * (e.g. "breath_hold" on sleep and grounding arcs). Enforced at pick time
   * in the engine, not merely prompted.
   */
  excludeWidgetEngines?: readonly string[];
  /** Widget ids already used earlier in this sitting. */
  avoid: string[];
  /** Deterministic seed for this sitting. */
  seed: string;
  /** Composition engines preferred by the blog knowledge graph, when matched. */
  preferredEngines?: readonly StepEngineId[];
  /** Widget families preferred by the blog knowledge graph, when matched. */
  preferredFamilies?: readonly WidgetFamily[];
  /** Short knowledge note appended to whyForYou copy (first/last step). */
  knowledgeNote?: string | null;
}

/** One authored step. Nothing here needs an LLM to be useful. */
export interface StepDraft {
  engine: StepEngineId;
  widgetId: string;
  role: SlotRole;
  /** Shell step kind, so the step renders without a rewrite. */
  kind: import("@/lib/session-shell/types").StepKind;
  title: string;
  /** 3–5 beats: setup, the concrete action, the stop condition. */
  script: string[];
  prompt: string;
  /** Why this step, in one honest sentence. */
  whyForYou: string;
  seconds: number;
  intensity: 1 | 2 | 3 | 4 | 5;
  optional?: boolean;
  /** The step the rest of the sitting hinges on. */
  keystone?: boolean;
  safety?: string;
}

/** A complete sitting before any AI touches it. */
export interface SessionDraft {
  id: string;
  title: string;
  objective: string;
  intro: string;
  universe: string | null;
  framework: string | null;
  groundingOnly: boolean;
  /** The mode the sitting was actually built in, after any honest upgrade. */
  mode: "single" | "sequence" | "open";
  /** True when `single` could not carry the promised minutes and became a sequence. */
  modeOverridden?: boolean;
  safety?: string;
  steps: StepDraft[];
  /** Sum of step seconds. Must sit inside the reader's ±10% window. */
  totalSeconds: number;
}

/** What the reader brought to the sitting. */
export interface SessionInput {
  intent?: string | null;
  gate?: "morning" | "midday" | "evening" | "night" | string | null;
  energy?: "low" | "medium" | "high" | string | null;
  /** Minutes the reader offered. */
  minutes?: number;
  /** Exact time contract in seconds. Wins over `minutes` when both are present. */
  budgetSeconds?: number;
  /** One practice, a short sequence, or an open unfolding. */
  mode?: "single" | "sequence" | "open" | null;
  /** Exact step count the engine asked for. */
  steps?: number | null;
  /** Universe id or library session id (`OBS-001`) the library matched. */
  universe?: string | null;
  /** Framework id + phases from the session engine. */
  framework?: string | null;
  phases?: string[] | null;
  /**
   * The framework's preferred widget-engine names, parallel to `phases`.
   * Without these the arc builder discarded the engine's own preferences and
   * fell back to list order — the decider chose the arc, then the architect
   * ignored half of the choice.
   */
  engines?: string[] | null;
  /** Safety verdict from pre-composition screening. */
  safety?: "clear" | "adapt" | "rest_only" | "hold" | "refer" | null;
  /** Deterministic seed. Omit and the date + gate is used. */
  seed?: string;
  /** Library session ids already used recently, so today is not yesterday. */
  exclude?: string[];
  /** Blog-derived knowledge (concepts → engine/family preferences + note). */
  knowledge?: {
    engines?: readonly StepEngineId[];
    families?: readonly WidgetFamily[];
    note?: string | null;
  } | null;
}

/**
 * A composition engine. Deterministic: the same context always produces the
 * same step, which is what lets two readers with the same sitting get the same
 * shape and different copy.
 */
export interface StepEngine {
  id: StepEngineId;
  label: string;
  /** Roles this engine can carry. */
  slots: SlotRole[];
  /** Catalog widget ids this engine may draw from. */
  widgets: readonly string[];
  /** Shell step kind this engine emits. */
  kind: import("@/lib/session-shell/types").StepKind;
  /** Short, plain instruction lines used to build the script. */
  lines: Record<string, string>;
  supports(role: SlotRole): boolean;
  generate(ctx: SlotContext): StepDraft;
}
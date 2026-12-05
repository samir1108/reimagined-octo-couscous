/**
 * Session library importer — makes the 1,000-session universe executable.
 *
 * `universes.ts` is the canonical taxonomy, but its rows were only ever
 * metadata: the `session_library` tables were created empty, so the composer
 * had nothing canonical to write inside. This module turns every library
 * session into a real sitting — arc, engines, widgets, eight layers, and a
 * duration that matches its declared minutes — using the same engine the live
 * composer uses. A session that fails the library contract is reported rather
 * than inserted, so the table only ever holds sittings that can actually run.
 *
 * Pure: no database, no network. `scripts/seed-session-library.mjs` does I/O.
 */

import { buildLibrarySeed, UNIVERSES, type LibrarySession } from "./universes";
import { composeSessionDraft, describeDraft } from "@/lib/session/compose/architect";
import { validateDraft } from "@/lib/session/compose/validator";
import {
  buildStep,
  validateLibrarySession,
  type LibrarySessionContract,
  type StepContract,
  type StepType,
} from "./contract";

/**
 * Slot role → the contract's step taxonomy.
 *
 * A role has more than one honest type, because the contract forbids two
 * consecutive steps of the same type while an arc legitimately holds two
 * explorations in a row. Each role is a cycle: the importer takes the next
 * type that the previous step did not already use.
 */
const STEP_TYPE_CYCLE: Record<string, StepType[]> = {
  arrive: ["arrival", "interaction"],
  settle: ["settling", "silence"],
  explore: ["observation", "investigation"],
  express: ["reflection", "inquiry"],
  choose: ["interaction", "integration"],
  practice: ["practice", "practice"],
  integrate: ["integration", "reflection"],
};

const FALLBACK_TYPE: StepType = "practice";

/** The next type for a role that does not repeat the step before it. */
function nextType(role: string, previous: StepType | null): StepType {
  const cycle = STEP_TYPE_CYCLE[role];
  if (!cycle || cycle.length === 0) return previous === FALLBACK_TYPE ? "reflection" : FALLBACK_TYPE;
  const first = cycle.find((type) => type !== previous);
  return first ?? cycle[0];
}

export interface BuiltSession {
  session: LibrarySession;
  contract: LibrarySessionContract;
  steps: StepContract[];
}

export interface ImportReport {
  total: number;
  built: number;
  rejected: number;
  /** Why each rejected session was rejected. */
  reasons: Array<{ id: string; codes: string[] }>;
}

/** One library session, composed and validated. Null when it cannot run. */
export function buildLibrarySession(entry: LibrarySession): BuiltSession | null {
  // The library declares its own step count, and a sitting that declares eight
  // or more steps is an open unfolding — not a sequence clipped at seven.
  const mode = entry.steps <= 1 ? "single" : entry.steps <= 7 ? "sequence" : "open";
  const draft = composeSessionDraft({
    intent: entry.objective,
    universe: entry.universe,
    minutes: entry.minutes,
    steps: entry.steps,
    mode,
    seed: `library:${entry.id}`,
  });

  const draftCheck = validateDraft(draft, {
    universe: entry.universe,
    minutes: entry.minutes,
    steps: entry.steps,
  });
  if (!draftCheck.ok) return null;

  const steps: StepContract[] = [];
  const usedTitles = new Set<string>();
  let previousType: StepType | null = null;
  draft.steps.forEach((step, index) => {
    const type = nextType(step.role, previousType);
    // The contract reads `type:objective` and refuses an exact repeat. Two
    // steps can legitimately share a title when the engine's pool is small;
    // the widget label separates them without inventing anything.
    let objective = step.title;
    if (usedTitles.has(`${type}:${objective.toLowerCase()}`)) {
      objective = `${objective} — ${step.widgetId.replace(/_/g, " ")}`;
    }
    usedTitles.add(`${type}:${objective.toLowerCase()}`);
    previousType = type;
    steps.push(
      buildStep({
        sessionId: entry.id,
        order: index + 1,
        type,
        engine: step.engine,
        widgetId: step.widgetId,
        objective,
        seconds: step.seconds,
        next: index === draft.steps.length - 1 ? null : `${entry.id}-${String(index + 2).padStart(2, "0")}`,
        interaction: step.script.join(" "),
        safety: step.safety,
      }),
    );
  });

  const contract: LibrarySessionContract = {
    id: entry.id,
    universe: entry.universe,
    title: entry.title,
    methodology: entry.methodology,
    objective: entry.objective,
    difficulty: entry.difficulty,
    minutes: entry.minutes,
    steps,
    safety: entry.safety,
  };

  const issues = validateLibrarySession(contract);
  if (issues.length > 0) return null;
  return { session: entry, contract, steps };
}

/** Build the whole universe. Never throws; reports what could not be built. */
export function buildSessionLibrary(): { built: BuiltSession[]; report: ImportReport } {
  const seed = buildLibrarySeed();
  const built: BuiltSession[] = [];
  const rejected: Array<{ id: string; codes: string[] }> = [];

  for (const entry of seed) {
    const result = buildLibrarySession(entry);
    if (result) built.push(result);
    else rejected.push({ id: entry.id, codes: ["library_or_draft_contract"] });
  }

  return {
    built,
    report: {
      total: seed.length,
      built: built.length,
      rejected: rejected.length,
      reasons: rejected,
    },
  };
}

/** Row shape for `public.session_library`. */
export function toSessionRow(entry: BuiltSession) {
  return {
    id: entry.session.id,
    universe: entry.session.universe,
    title: entry.session.title,
    methodology: entry.session.methodology,
    objective: entry.session.objective,
    difficulty: entry.session.difficulty,
    steps: entry.steps.length,
    minutes: entry.session.minutes,
    engines: Array.from(new Set(entry.steps.map((step) => step.engine))),
    safety: entry.session.safety ?? null,
    status: entry.session.status,
  };
}

/** Row shape for `public.session_library_steps`. */
export function toStepRows(entry: BuiltSession) {
  return entry.steps.map((step) => ({
    id: step.id,
    session_id: step.sessionId,
    ord: step.order,
    type: step.type,
    engine: step.engine,
    widget_id: step.widgetId,
    objective: step.objective,
    seconds: step.seconds,
    entry: step.entry,
    interaction: step.interaction,
    ai_role: step.aiRole,
    output: step.output,
    next_id: step.next,
    safety: step.safety ?? null,
    layers: step.layers,
  }));
}

/** Progression edges inside a universe: 001 → 002 → 003 … */
export function toGraphRows(entries: BuiltSession[]) {
  const byUniverse = new Map<string, string[]>();
  for (const entry of entries) {
    const list = byUniverse.get(entry.session.universe) ?? [];
    list.push(entry.session.id);
    byUniverse.set(entry.session.universe, list);
  }
  const edges: Array<{ session_id: string; related_id: string; kind: string }> = [];
  for (const ids of byUniverse.values()) {
    const sorted = [...ids].sort();
    for (let i = 1; i < sorted.length; i += 1) {
      edges.push({ session_id: sorted[i - 1], related_id: sorted[i], kind: "next" });
    }
  }
  return edges;
}

/** One-line summary for the run log. */
export function summarize(report: ImportReport): string {
  const perUniverse = UNIVERSES.map(
    (universe) => `${universe.prefix}:${universe.count}`,
  ).join(" ");
  return [
    `sessions ${report.built}/${report.total}`,
    `rejected ${report.rejected}`,
    `universes ${UNIVERSES.length} (${perUniverse})`,
  ].join(" · ");
}

/** Human-readable dump of one sitting, for QA of the seeded rows. */
export function describeBuilt(entry: BuiltSession): string {
  return [
    `${entry.session.id} ${entry.session.title} (${entry.session.minutes}m, ${entry.steps.length} steps)`,
    ...describeDraft({
      id: entry.session.id,
      title: entry.session.title,
      objective: entry.session.objective,
      intro: "",
      universe: entry.session.universe,
      framework: null,
      groundingOnly: false,
      mode: "sequence",
      safety: entry.session.safety,
      steps: entry.steps.map((step) => ({
        engine: step.engine as never,
        widgetId: step.widgetId,
        role: "explore",
        kind: "practice" as never,
        title: step.objective,
        script: [step.interaction],
        prompt: step.interaction,
        whyForYou: step.objective,
        seconds: step.seconds,
        intensity: 2,
      })),
      totalSeconds: entry.steps.reduce((sum, step) => sum + step.seconds, 0),
    }),
  ].join("\n");
}
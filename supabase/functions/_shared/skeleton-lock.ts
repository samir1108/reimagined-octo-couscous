/**
 * skeleton-lock.ts — the shared arc/widget lock between the session brain and
 * the server composer.
 *
 * The client's engines build a whole sitting: which slot each step occupies,
 * which composition engine writes it, which curated widget renders it, and how
 * many seconds it gets. The server composer may rewrite the *copy*. It may not
 * change the *shape*.
 *
 * This module is pure TypeScript — no Deno, no browser APIs — so it can be
 * imported by the edge functions AND by `src/` (through
 * src/supabase/_shared/skeleton-lock).
 */

/** One slot exactly as the engines built it. */
export interface WireSlot {
  order: number;
  role: string;
  engine: string;
  widgetId: string;
  kind: string;
  title: string;
  script: string[];
  prompt: string;
  whyForYou: string;
  seconds: number;
  intensity: number;
  keystone: boolean | null;
  safety: string | null;
}

/** A whole sitting as the engines built it. */
export interface WireSkeleton {
  id: string;
  title: string;
  objective: string;
  intro: string;
  universe: string | null;
  framework: string | null;
  groundingOnly: boolean;
  mode: string;
  safety: string | null;
  totalSeconds: number;
  steps: WireSlot[];
}

/** Minimal step shape this module reads from and writes to. */
export interface LockableStep {
  kind?: string;
  title?: string;
  script?: string[];
  prompt?: string;
  params?: Record<string, unknown>;
  durationSeconds?: number;
  est_minutes?: number;
  whyForYou?: string;
  keystone?: boolean;
  optional?: boolean;
  [key: string]: unknown;
}

/**
 * Defensive parse. A skeleton from an older client, or a hand-crafted request,
 * must never take the sitting down: anything that does not parse cleanly
 * returns null and the composer behaves exactly as it did before.
 */
export function parseSkeleton(raw: unknown): WireSkeleton | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Record<string, unknown>;
  const stepsRaw = candidate.steps;
  if (!Array.isArray(stepsRaw) || stepsRaw.length === 0) return null;

  const steps: WireSlot[] = [];
  for (let index = 0; index < stepsRaw.length; index += 1) {
    const row = stepsRaw[index];
    if (!row || typeof row !== "object") return null;
    const slot = row as Record<string, unknown>;
    const widgetId = typeof slot.widgetId === "string" ? slot.widgetId.trim() : "";
    if (!widgetId) return null;
    const seconds = Number(slot.seconds);
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    steps.push({
      order: Number.isFinite(Number(slot.order)) ? Number(slot.order) : index + 1,
      role: typeof slot.role === "string" ? slot.role : "explore",
      engine: typeof slot.engine === "string" ? slot.engine : "",
      widgetId,
      kind: typeof slot.kind === "string" ? slot.kind : "practice",
      title: typeof slot.title === "string" ? slot.title : "",
      script: Array.isArray(slot.script) ? (slot.script as unknown[]).map((l) => String(l)) : [],
      prompt: typeof slot.prompt === "string" ? slot.prompt : "",
      whyForYou: typeof slot.whyForYou === "string" ? slot.whyForYou : "",
      seconds: Math.round(seconds),
      intensity: Number.isFinite(Number(slot.intensity)) ? Number(slot.intensity) : 2,
      keystone: typeof slot.keystone === "boolean" ? slot.keystone : null,
      safety: typeof slot.safety === "string" ? slot.safety : null,
    });
  }

  const grounding = candidate.groundingOnly === true;
  return {
    id: typeof candidate.id === "string" ? candidate.id : "draft",
    title: typeof candidate.title === "string" ? candidate.title : "",
    objective: typeof candidate.objective === "string" ? candidate.objective : "",
    intro: typeof candidate.intro === "string" ? candidate.intro : "",
    universe: typeof candidate.universe === "string" ? candidate.universe : null,
    framework: typeof candidate.framework === "string" ? candidate.framework : null,
    groundingOnly: grounding,
    mode: typeof candidate.mode === "string" ? candidate.mode : "sequence",
    safety: typeof candidate.safety === "string" ? candidate.safety : null,
    totalSeconds: steps.reduce((sum, slot) => sum + slot.seconds, 0),
    steps: steps.sort((a, b) => a.order - b.order),
  };
}

/**
 * The lock text for the composer's system prompt. It states the shape as an
 * instruction rather than as a suggestion, so a model that ignores it still
 * cannot ship a wrong shape — `applySkeleton` restores it afterwards.
 */
export function skeletonLockBlock(skeleton: WireSkeleton): string {
  const shape = skeleton.steps
    .map(
      (slot) =>
        `  ${String(slot.order).padStart(2, "0")} ${slot.role}/${slot.engine} → widget "${slot.widgetId}" · ${slot.seconds}s · kind ${slot.kind}${slot.keystone ? " · keystone" : ""}`,
    )
    .join("\n");
  return [
    "SKELETON LOCK (shape is decided — you may not change it):",
    `  Sitting: ${skeleton.title || "(unnamed)"}${skeleton.universe ? ` · universe ${skeleton.universe}` : ""} · mode ${skeleton.mode} · ${skeleton.totalSeconds}s total.`,
    `  Objective: ${skeleton.objective || "(the reader's own words)"}.`,
    shape,
    "  RULES:",
    `  - Return exactly ${skeleton.steps.length} steps, in this order.`,
    "  - Never change a step's widgetId, kind, engine, or durationSeconds.",
    "  - For each step, rewrite only its title, script, prompt and whyForYou.",
    "  - The title must name the practice above it, not a different one.",
    skeleton.groundingOnly
      ? "  - This is a grounding-only sitting: no witnessing, no inquiry, no confrontation."
      : "",
    skeleton.safety ? `  - Safety note for this arc: ${skeleton.safety}` : "",
    `SESSION INTRO (rewrite in your own voice, one or two sentences): ${skeleton.intro}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** True when a step carries enough rewritten copy to be worth keeping. */
function hasUsableCopy(step: LockableStep): boolean {
  const title = typeof step.title === "string" ? step.title.trim() : "";
  const script = Array.isArray(step.script)
    ? step.script.filter((line) => typeof line === "string" && line.trim().length > 0)
    : [];
  return title.length >= 3 || script.length >= 2;
}

export interface SkeletonMergeResult {
  steps: LockableStep[];
  /** Steps whose copy the model left too thin to use; the engine's survives. */
  keptEngineCopy: number;
  /** True when the model returned a different number of steps than the lock. */
  resized: boolean;
}

/**
 * Merge the composer's copy into the engines' shape.
 *
 * The skeleton owns order, role, engine, kind, widgetId and seconds. The
 * composer owns title, script, prompt and whyForYou. A step whose copy is too
 * thin to run keeps the engine's own, so a weak rewrite never produces a
 * blank practice.
 */
export function applySkeleton(
  skeleton: WireSkeleton,
  planSteps: ReadonlyArray<LockableStep> | null | undefined,
): SkeletonMergeResult {
  const incoming = Array.isArray(planSteps) ? planSteps : [];
  const used = new Set<number>();

  /**
   * Bind copy to a slot by what the step actually is, not by where it happens
   * to sit in the array.
   *
   * Taking the first unused step meant a journal script could land in a
   * witness slot and the widget would run the wrong practice for the whole
   * sitting. So: a step that names this slot's widget is that slot's copy;
   * only a step with no named widget at all falls back to positional pairing,
   * and only among the steps that survive.
   */
  const findFor = (slot: WireSlot, position: number): LockableStep | undefined => {
    let direct = -1;
    for (let i = 0; i < incoming.length; i += 1) {
      if (used.has(i)) continue;
      const params = incoming[i].params as Record<string, unknown> | undefined;
      if (params?.widgetId === slot.widgetId && hasUsableCopy(incoming[i])) {
        direct = i;
        break;
      }
    }
    if (direct >= 0) {
      used.add(direct);
      return incoming[direct];
    }
    // Unnamed steps pair positionally, so a model that dropped the widgetId
    // still has its copy land where the engine meant it.
    if (position < incoming.length && !used.has(position) && hasUsableCopy(incoming[position])) {
      used.add(position);
      return incoming[position];
    }
    for (let i = 0; i < incoming.length; i += 1) {
      if (used.has(i) || !hasUsableCopy(incoming[i])) continue;
      used.add(i);
      return incoming[i];
    }
    return undefined;
  };

  const steps: LockableStep[] = skeleton.steps.map((slot, position) => {
    const source: LockableStep = findFor(slot, position) ?? {};

    const script = Array.isArray(source.script)
      ? source.script.filter((line) => typeof line === "string" && line.trim().length > 0)
      : [];
    const title = typeof source.title === "string" ? source.title.trim() : "";
    const prompt = typeof source.prompt === "string" ? source.prompt.trim() : "";
    const why = typeof source.whyForYou === "string" ? source.whyForYou.trim() : "";

    const merged: LockableStep = {
      ...source,
      kind: slot.kind,
      title: title.length >= 3 ? title : slot.title,
      script: script.length >= 2 ? script : slot.script,
      prompt: prompt || slot.prompt,
      whyForYou: why || slot.whyForYou,
      // The shape is the engine's, always.
      durationSeconds: slot.seconds,
      est_minutes: Math.max(1, Math.round(slot.seconds / 60)),
      keystone: slot.keystone === null ? source.keystone === true : slot.keystone,
      optional: source.optional === true,
      params: {
        ...((source.params as Record<string, unknown>) ?? {}),
        // Provenance keys survive the contract's param sanitiser, so the
        // widget the engine chose is the widget that renders, and the engine
        // that chose it survives for attribution.
        widgetId: slot.widgetId,
        slotRole: slot.role,
        ...(slot.engine ? { engine: slot.engine } : {}),
      },
    };
    if (slot.safety) merged.safety = slot.safety;
    return merged;
  });

  return {
    steps,
    keptEngineCopy: steps.filter((step, i) => step.title === skeleton.steps[i].title).length,
    resized: incoming.length !== skeleton.steps.length,
  };
}

/** Report the shape, for logs and the tuning panel. */
export function describeSkeleton(skeleton: WireSkeleton): string {
  return skeleton.steps
    .map(
      (slot) =>
        `${String(slot.order).padStart(2, "0")} ${slot.role}/${slot.engine} ${slot.widgetId} ${slot.seconds}s`,
    )
    .join(" | ");
}
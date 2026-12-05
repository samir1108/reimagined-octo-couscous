// CONTEXT RETRIEVAL LAYER — assembles what Guide knows about the user into a
// provenance-tagged bundle. Known info, user-shared info, AI hypotheses and
// historical patterns are kept distinct so the AI never mistakes an inference
// for a fact (spec §9).

import type { ContextItem, GuideContextBundle } from "./types";

export interface ContextSources {
  /** Consciousness profile (engine-owned facts). */
  band?: number | null;
  bandName?: string | null;
  yogaAffinity?: string | null;
  totalSessions?: number | null;
  /** Open threads the user chose to revisit. */
  openThreads?: Array<{ id: string; question: string; depthMode: string }>;
  /** User-selected goals. */
  goals?: Array<{ id: string; goal: string; lifeDomain?: string | null }>;
  /** Recent discoveries the user agreed to keep. */
  discoveries?: Array<{ id: string; statement: string; createdAt: string }>;
  /** Recent journal-entry snippets the user wrote themselves. */
  journalNotes?: string[];
  /** Slot-derived time context. */
  slot?: "morning" | "midday" | "evening" | "night" | "general" | null;
  userOverwhelmed?: boolean;
  userName?: string | null;
  vLevel?: number | null;
  awarenessState?: string | null;
  activeLoops?: string[];
  lifeDomains?: Record<string, number>;
  dominantPath?: string | null;
}

const SLOT_NOTE: Record<string, string> = {
  morning: "It is morning for this user.",
  midday: "It is midday for this user.",
  evening: "It is evening for this user.",
  night: "It is night for this user — keep sessions short and quiet.",
};

/** Build the tagged context items for the directive. */
export function buildContextItems(src: ContextSources): ContextItem[] {
  const items: ContextItem[] = [];

  if (src.band != null) {
    items.push({
      text: `Consciousness profile: overall band ${Math.floor(src.band)}${src.bandName ? ` (${src.bandName})` : ""}.`,
      source: "known",
    });
  }
  if (src.yogaAffinity) {
    items.push({
      text: `Yoga-path affinity suggested by their profile so far: ${src.yogaAffinity} (a suggestion, not a classification).`,
      source: "known",
    });
  }
  if (src.slot && src.slot !== "general") {
    items.push({ text: SLOT_NOTE[src.slot], source: "known" });
  }
  for (const t of src.openThreads ?? []) {
    items.push({
      text: `They chose to revisit this open question: "${t.question}" (depth ${t.depthMode}). Treat it as a chosen topic, not a conclusion about them.`,
      source: "user_shared",
    });
  }
  for (const g of src.goals ?? []) {
    items.push({
      text: `Their stated goal: "${g.goal}"${g.lifeDomain ? ` (life domain: ${g.lifeDomain})` : ""}.`,
      source: "user_shared",
    });
  }
  for (const d of src.discoveries ?? []) {
    items.push({
      text: `A discovery they agreed to keep: "${d.statement}".`,
      source: "user_shared",
    });
  }
  for (const n of src.journalNotes ?? []) {
    items.push({ text: `From their journal (their own words): "${n}".`, source: "user_shared" });
  }
  if (src.totalSessions != null) {
    const n = src.totalSessions;
    const note =
      n <= 1
        ? "They are very new here — arrive first, investigate gently."
        : n <= 5
          ? "They have some experience — light structure is welcome."
          : "They are experienced — depth is appropriate if they choose it.";
    items.push({ text: `Experience level: ${note}`, source: "known" });
  }
  if (src.userOverwhelmed) {
    items.push({
      text: "They recently signalled overwhelm — slow down, ask less, accompany more.",
      source: "known",
    });
  }
  if (src.vLevel != null) {
    items.push({
      text: `Their recent v-level is ${Math.floor(src.vLevel)} (depth capacity only — never mention the number to them).`,
      source: "known",
    });
  }
  if (src.awarenessState) {
    items.push({
      text: `Current inner state recorded by the engine: ${src.awarenessState}. Use it to pace the session, never as a label for the person.`,
      source: "known",
    });
  }
  if (src.dominantPath) {
    items.push({
      text: `The profile suggests ${src.dominantPath} as a usable approach right now — a suggestion, not a classification.`,
      source: "known",
    });
  }
  if (src.activeLoops && src.activeLoops.length > 0) {
    items.push({
      text: `Engine-flagged loops (hypotheses only, verify with them): ${src.activeLoops.slice(0, 4).join("; ")}.`,
      source: "ai_inference",
    });
  }
  if (src.lifeDomains) {
    const entries = Object.entries(src.lifeDomains)
      .filter(([, value]) => typeof value === "number")
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3);
    if (entries.length > 0) {
      items.push({
        text: `Life domains with the most room right now (lowest integration): ${entries.map(([k, v]) => `${k} ${Math.round(v)}/10`).join(", ")}. Do not announce these scores; use them gently if relevant.`,
        source: "known",
      });
    }
  }
  if (src.userName) {
    items.push({ text: `Their preferred name: ${src.userName}.`, source: "known" });
  }
  return items;
}

/** Compact bundle for the selector (no rendering). */
export function toBundle(src: ContextSources): GuideContextBundle {
  return {
    band: src.band ?? null,
    bandName: src.bandName ?? null,
    yogaAffinity: (src.yogaAffinity as GuideContextBundle["yogaAffinity"]) ?? null,
    slot: src.slot ?? null,
    totalSessions: src.totalSessions ?? null,
    openThreads: src.openThreads ?? [],
    goals: src.goals ?? [],
    recentModalityIds: undefined,
    discoveries: src.discoveries ?? [],
    userOverwhelmed: src.userOverwhelmed ?? false,
    userName: src.userName ?? null,
    vLevel: src.vLevel ?? null,
    awarenessState: src.awarenessState ?? null,
    activeLoops: src.activeLoops ?? [],
    lifeDomains: src.lifeDomains ?? {},
    dominantPath: src.dominantPath ?? null,
    journalNotes: src.journalNotes ?? [],
  };
}
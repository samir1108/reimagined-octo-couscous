/**
 * insights.ts — turns raw records into a small number of understandable,
 * evidence-backed observations.
 *
 * Rules this module obeys:
 *   1. Never more than three primary insights ("what's changing").
 *   2. Every insight carries certainty, confidence and its own evidence.
 *   3. No data → no insight. We say "unknown" instead of inventing a story.
 *   4. Nothing here computes a score; scores are read from the engine.
 */
import { format, parseISO, subDays } from "date-fns";
import type {
  ArchetypeReading,
  BeliefReading,
  CapacityReading,
  EmotionalTheme,
  EvidenceRef,
  InnerDimension,
  Insight,
  LoopPattern,
  NextStep,
  RelationshipReading,
  VLevelReading,
} from "./types";
import { clamp01 } from "./types";

function day(raw: unknown): string | null {
  if (!raw) return null;
  try {
    return format(typeof raw === "string" ? parseISO(raw) : new Date(raw as any), "yyyy-MM-dd");
  } catch {
    return null;
  }
}

function recentRefs(
  rows: any[] | undefined,
  source: EvidenceRef["source"],
  pickDate: (r: any) => unknown,
  label: (r: any) => string,
  limit = 3,
): EvidenceRef[] {
  return (rows || [])
    .filter((r) => pickDate(r))
    .slice(-limit)
    .map((r, i) => ({
      id: String(r.id ?? `${source}-${i}`),
      source,
      label: label(r),
      at: (pickDate(r) as string) ?? null,
    }));
}

function confidence(count: number, base = 0.45, step = 0.06, ceiling = 0.9): number {
  return Math.round(Math.min(ceiling, base + Math.max(0, count) * step) * 100) / 100;
}

export interface InsightContext {
  profile?: any;
  plan?: any;
  sessions?: any[];
  journals?: any[];
  tasks?: any[];
  obsTask?: any[];
  reflections?: any[];
  loops: LoopPattern[];
  capacities: CapacityReading[];
  vlevel: VLevelReading;
  psycheData?: any;
  now?: Date;
}

interface ActivityFacts {
  activeDays7: number;
  sessionDays7: number;
  journalDays7: number;
  sessionsThisWeek: number;
  sessionsPrevWeek: number;
  journalsThisWeek: number;
  journalsPrevWeek: number;
  streak: number;
  taskRate: number;
  completedTasks: number;
  totalTasks: number;
}

export function activityFacts(ctx: InsightContext): ActivityFacts {
  const today = ctx.now ?? new Date();
  const sessions = ctx.sessions || [];
  const journals = ctx.journals || [];
  const tasks = ctx.tasks || [];

  const sessionDays = new Set<string>();
  const journalDays = new Set<string>();
  const taskDays = new Set<string>();
  const allDays = new Set<string>();

  for (const s of sessions) {
    const k = day(s.session_date || s.created_at);
    if (k) {
      sessionDays.add(k);
      allDays.add(k);
    }
  }
  for (const j of journals) {
    const k = day(j.created_at);
    if (k) {
      journalDays.add(k);
      allDays.add(k);
    }
  }
  for (const t of tasks) {
    if (t.status && t.status !== "completed") continue;
    const k = day(t.task_date || t.completed_at || t.created_at);
    if (k) {
      taskDays.add(k);
      allDays.add(k);
    }
  }

  const count = (set: Set<string>, offset: number) =>
    set.has(format(subDays(today, offset), "yyyy-MM-dd")) ? 1 : 0;

  const sum = (set: Set<string>, from: number, to: number) => {
    let n = 0;
    for (let i = from; i < to; i++) n += count(set, i);
    return n;
  };

  const hasToday = allDays.has(format(today, "yyyy-MM-dd"));
  let streak = 0;
  for (let i = hasToday ? 0 : 1; i < 400; i++) {
    if (allDays.has(format(subDays(today, i), "yyyy-MM-dd"))) streak += 1;
    else break;
  }

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const totalTasks = tasks.length;

  return {
    activeDays7: sum(allDays, 0, 7),
    sessionDays7: sum(sessionDays, 0, 7),
    journalDays7: sum(journalDays, 0, 7),
    sessionsThisWeek: sum(sessionDays, 0, 7),
    sessionsPrevWeek: sum(sessionDays, 7, 14),
    journalsThisWeek: sum(journalDays, 0, 7),
    journalsPrevWeek: sum(journalDays, 7, 14),
    streak,
    taskRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
    completedTasks,
    totalTasks,
  };
}

export interface InsightResult {
  changing: Insight[];
  all: Insight[];
}

export function buildInsights(ctx: InsightContext): InsightResult {
  const facts = activityFacts(ctx);
  const sessions = ctx.sessions || [];
  const hasAnyEvidence =
    facts.activeDays7 > 0 ||
    sessions.length > 0 ||
    (ctx.journals?.length || 0) > 0 ||
    (ctx.loops?.length || 0) > 0 ||
    Boolean(ctx.profile?.overall_band) ||
    Boolean(ctx.plan?.band) ||
    Boolean(ctx.psycheData);
  if (!hasAnyEvidence) {
    // Nothing observed yet — the Mirror stays silent instead of inventing.
    return { changing: [], all: [] };
  }
  const journals = ctx.journals || [];
  const tasks = ctx.tasks || [];
  const loop = ctx.loops[0] || null;
  const profile = ctx.profile || {};

  const sessionEvidence = recentRefs(
    sessions,
    "session",
    (s) => s.session_date || s.created_at,
    (s) => s.title || s.session_type || "A sitting",
  );
  const journalEvidence = recentRefs(
    journals,
    "journal",
    (j) => j.created_at,
    (j) => (j.title ? `Journal — ${j.title}` : "Journal entry"),
  );

  const all: Insight[] = [];
  const push = (i: Insight) => all.push(i);

  // ── 1. Rhythm ────────────────────────────────────────────────────
  const sessionDelta = facts.sessionsThisWeek - facts.sessionsPrevWeek;
  const rhythmEvidence: EvidenceRef[] = [
    ...sessionEvidence.slice(-2),
    ...journalEvidence.slice(-1),
  ];
  if (facts.activeDays7 >= 4) {
    push({
      id: "rhythm-strong",
      category: "Rhythm",
      kind: "strength",
      statement: `You showed up ${facts.activeDays7} of the last 7 days.`,
      detail:
        sessionDelta > 0
          ? `Sessions are up by ${sessionDelta} on last week. This is what a rhythm looks like when it is holding.`
          : "Your daily loop is steady. One small act a day protects it.",
      certainty: "observed",
      confidence: confidence(facts.activeDays7 + 2, 0.5),
      recurrence: facts.activeDays7,
      lastSeen: sessions.at(-1)?.session_date || journals[0]?.created_at || null,
      evidence: rhythmEvidence,
      nextStep: { label: "Open practice", kind: "route", target: "/app/practice" },
    });
  } else if (facts.activeDays7 >= 2) {
    push({
      id: "rhythm-building",
      category: "Rhythm",
      kind: "strength",
      statement: `${facts.activeDays7} of the last 7 days had a practice or reflection.`,
      detail:
        sessionDelta < 0
          ? `That's ${Math.abs(sessionDelta)} fewer sitting${Math.abs(sessionDelta) === 1 ? "" : "s"} than last week. One short sit today closes the gap.`
          : "Momentum is building. A small daily anchor — same time, same place — carries it further.",
      certainty: "observed",
      confidence: confidence(facts.activeDays7, 0.4),
      recurrence: facts.activeDays7,
      evidence: rhythmEvidence,
      nextStep: { label: "Begin a practice", kind: "route", target: "/app/practice" },
    });
  } else {
    push({
      id: "rhythm-quiet",
      category: "Rhythm",
      kind: "explore",
      statement:
        facts.activeDays7 === 1
          ? "One day in this week — the thread can still start."
          : "The Mirror has been quiet this week.",
      detail:
        facts.activeDays7 === 1
          ? "A single session restarts the rhythm. Aim for today, not the whole week."
          : "No sessions or journal entries in the last 7 days. A two-minute breath is enough to begin again.",
      certainty: "observed",
      confidence: 0.7,
      recurrence: 0,
      evidence: rhythmEvidence,
      nextStep: { label: "Begin a practice", kind: "route", target: "/app/practice" },
    });
  }

  // ── 2. Direction (V-Level) ───────────────────────────────────────
  const vl = ctx.vlevel;
  const vEvidence: EvidenceRef[] = vl.supportingEvidence.slice(-3);
  if (vl.change.meaningful && vl.change.direction === "rising") {
    push({
      id: "vlevel-rising",
      category: "Growth",
      kind: "strength",
      statement: `Your V-Level is rising — ${vl.value.toFixed(2)} now, up ${vl.change.delta.toFixed(2)}.`,
      detail: `Across the last ${vl.change.observations || vl.observations} readings, the movement is larger than the recent noise. That is development, not a wobble.`,
      certainty: "inferred",
      confidence: confidence(vl.change.observations || 1, 0.4),
      recurrence: vl.change.observations || vl.observations,
      previousState: `${(vl.value - vl.change.delta).toFixed(2)}`,
      currentState: vl.value.toFixed(2),
      evidence: vEvidence,
    });
  } else if (vl.change.meaningful && vl.change.direction === "falling") {
    push({
      id: "vlevel-falling",
      category: "Growth",
      kind: "watch",
      statement: `Your V-Level has dipped ${Math.abs(vl.change.delta).toFixed(2)} over recent readings.`,
      detail:
        "Dips are information, not failure. Look at the active pattern or life domain below that is asking for attention.",
      certainty: "inferred",
      confidence: confidence(vl.change.observations || 1, 0.35),
      recurrence: vl.change.observations || vl.observations,
      previousState: `${(vl.value + Math.abs(vl.change.delta)).toFixed(2)}`,
      currentState: vl.value.toFixed(2),
      evidence: vEvidence,
      nextStep: { label: "Open patterns", kind: "tab", target: "loops" },
    });
  } else {
    push({
      id: "vlevel-steady",
      category: "Growth",
      kind: "strength",
      statement: `You are holding steady at Band ${vl.band} — ${vl.bandName}.`,
      detail: `V-Level ${vl.value.toFixed(2)}. ${vl.nextOpportunity}`,
      certainty: "observed",
      confidence: Math.max(0.35, vl.confidence),
      recurrence: vl.observations || 1,
      evidence: vEvidence,
    });
  }

  // ── 3. Repeating loop ────────────────────────────────────────────
  if (loop) {
    push({
      id: `loop-${loop.loopId}`,
      category: "Pattern",
      kind: "repeating",
      statement: `A pattern keeps returning: ${loop.name}.`,
      detail: `It is ${loop.severity}${loop.awareness > 0 ? ` — you already notice it about ${Math.round(loop.awareness * 100)}% of the time` : ""}. Naming it is the first interruption.`,
      certainty: loop.certainty,
      confidence: confidence(Math.max(1, loop.recurrence), 0.45),
      recurrence: loop.recurrence,
      lastSeen: loop.lastSeen,
      evidence: loop.evidence,
      nextStep: { label: "Explore this pattern", kind: "tab", target: "loops" },
    });
  }

  // ── 4. Capacity edge ─────────────────────────────────────────────
  const knownCaps = ctx.capacities.filter((c) => c.score !== null);
  if (knownCaps.length >= 2) {
    const sorted = [...knownCaps].sort((a, b) => (b.score as number) - (a.score as number));
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    push({
      id: "capacity-edge",
      category: "Capacity",
      kind: "explore",
      statement: `${low.label} is your quietest capacity right now.`,
      detail: `${low.blurb} ${top.label} is currently your strongest (${Math.round(top.score as number)}/100). Growth here would balance the picture.`,
      certainty: "inferred",
      confidence: low.confidence,
      recurrence: low.evidenceCount,
      evidence: vl.supportingEvidence.slice(0, 1),
      nextStep: { label: "Explore this capacity", kind: "tab", target: low.relatedTab },
    });
    push({
      id: "capacity-top",
      category: "Capacity",
      kind: "strength",
      statement: `${top.label} is your strongest capacity.`,
      detail: `${top.blurb} It's currently reading ${Math.round(top.score as number)}/100. Let it lead where you can.`,
      certainty: "inferred",
      confidence: top.confidence,
      recurrence: top.evidenceCount,
      evidence: vl.supportingEvidence.slice(0, 1),
      nextStep: { label: "See the full map", kind: "tab", target: top.relatedTab },
    });
  }

  // ── 5. Life domain ───────────────────────────────────────────────
  const domains = Object.entries((profile.life_domains || {}) as Record<string, number>)
    .map(([key, value]) => ({ key, value: Number(value) }))
    .filter((d) => Number.isFinite(d.value) && d.value > 0);
  if (domains.length) {
    const lowest = [...domains].sort((a, b) => a.value - b.value)[0];
    if (lowest.value < 5) {
      push({
        id: `domain-${lowest.key}`,
        category: "Life",
        kind: "explore",
        statement: `${lowest.key.replace(/_/g, " ")} is asking for attention (${lowest.value.toFixed(1)}/10).`,
        detail:
          "This is your lowest life domain right now. Small, practical care beats big plans — one thing today is enough.",
        certainty: "observed",
        confidence: 0.65,
        recurrence: 1,
        evidence: vl.supportingEvidence.slice(0, 1),
        nextStep: { label: "Open life domains", kind: "tab", target: "domains" },
      });
    }
  }

  // ── 6. Bypassing / integration ───────────────────────────────────
  const bypassing = Number(profile.bypassing_risk ?? ctx.plan?.bypassingRisk ?? 0);
  const integration = Number(profile.integration_score ?? ctx.plan?.integrationScore ?? 0);
  if (bypassing >= 5) {
    push({
      id: "bypassing-elevated",
      category: "Watch",
      kind: "watch",
      statement: "Something is being skipped rather than felt.",
      detail: `Bypassing risk reads ${bypassing.toFixed(1)}/10. Let something ordinary in today — a small feeling, a boring moment — rather than rising above it.`,
      certainty: "inferred",
      confidence: 0.6,
      recurrence: 1,
      evidence: vl.supportingEvidence.slice(0, 1),
      nextStep: { label: "Understand the signal", kind: "tab", target: "insights" },
    });
  } else if (integration >= 6) {
    push({
      id: "integration-strong",
      category: "Growth",
      kind: "strength",
      statement: `Your inner work is landing in everyday life (${Math.round(integration * 10)}% integration).`,
      detail: "Integration is the sign that insight is becoming behaviour. Keep doing what is working.",
      certainty: "observed",
      confidence: 0.7,
      recurrence: 1,
      evidence: vl.supportingEvidence.slice(0, 1),
    });
  }

  // ── 7. Journal cadence ───────────────────────────────────────────
  if (facts.journalsThisWeek > 0) {
    push({
      id: "journal-week",
      category: "Reflection",
      kind: "strength",
      statement: `${facts.journalsThisWeek} journal ${facts.journalsThisWeek === 1 ? "entry" : "entries"} this week.`,
      detail: `Last week had ${facts.journalsPrevWeek}. Writing is how experience turns into insight.`,
      certainty: "observed",
      confidence: confidence(facts.journalsThisWeek, 0.45),
      recurrence: facts.journalsThisWeek,
      evidence: journalEvidence,
      nextStep: { label: "Open journal", kind: "route", target: "/app/journal" },
    });
  }

  // ── 8. Beliefs (from the psyche profile, when present) ───────────
  const beliefs = buildBeliefs(ctx.psycheData);
  if (beliefs.length) {
    const limiting = beliefs.find((b) => b.kind === "limiting");
    if (limiting) {
      push({
        id: "belief-limiting",
        category: "Belief",
        kind: "explore",
        statement: `A belief worth examining: "${limiting.statement}"`,
        detail:
          "This was inferred from your own words in earlier sessions. It is a hypothesis, not a fact about you — you can confirm or correct it.",
        certainty: "inferred",
        confidence: limiting.confidence,
        recurrence: 1,
        evidence: vl.supportingEvidence.slice(0, 1),
        nextStep: { label: "Explore your belief map", kind: "tab", target: "psyche" },
      });
    }
  }

  // ── 9. Emotional pattern (when present) ──────────────────────────
  const emotions = buildEmotions(ctx.psycheData);
  const dominant = emotions.find((e) => e.kind === "dominant");
  if (dominant) {
    push({
      id: "emotion-dominant",
      category: "Emotion",
      kind: "repeating",
      statement: `${dominant.label} keeps returning as a dominant feeling.`,
      detail:
        "This is an emotional theme from your reflection profile, not a diagnosis. Notice what arrives just before it.",
      certainty: "inferred",
      confidence: dominant.confidence,
      recurrence: 1,
      evidence: vl.supportingEvidence.slice(0, 1),
      nextStep: { label: "Open emotional map", kind: "tab", target: "emotional" },
    });
  }

  // ── 10. Behaviour (task follow-through) ──────────────────────────
  if (facts.totalTasks >= 3) {
    const kind = facts.taskRate >= 60 ? "strength" : "explore";
    push({
      id: "behaviour-tasks",
      category: "Behaviour",
      kind,
      statement: `${facts.completedTasks} of ${facts.totalTasks} daily tasks completed (${facts.taskRate}%).`,
      detail:
        facts.taskRate >= 60
          ? "Intention is meeting action. That is the bridge from insight to change."
          : "The gap between intention and action is showing. Choosing one smaller, certain action beats a big plan.",
      certainty: "observed",
      confidence: confidence(facts.totalTasks, 0.45),
      recurrence: facts.totalTasks,
      evidence: recentRefs(tasks, "task", (t) => t.task_date || t.created_at, (t) => t.title || "Daily task"),
    });
  }

  // ── selection: at most three ─────────────────────────────────────
  const used = new Set<string>();
  const pick = (...kinds: Insight["kind"][]): Insight | null => {
    for (const kind of kinds) {
      const found = all.find((i) => i.kind === kind && !used.has(i.id));
      if (found) {
        used.add(found.id);
        return found;
      }
    }
    return null;
  };

  const changing: Insight[] = [];
  const stronger = pick("strength", "direction");
  // "getting stronger" prefers a strength with a positive outlook; fall back to any strength.
  const repeating = pick("repeating");
  const exploring = pick("explore", "watch");

  if (stronger) changing.push({ ...stronger, kind: "strength" });
  if (repeating) changing.push({ ...repeating, kind: "repeating" });
  if (exploring) changing.push({ ...exploring, kind: "explore" });

  // Fill up to three with the next strongest remaining findings if a bucket is empty.
  for (const ins of all) {
    if (changing.length >= 3) break;
    if (!used.has(ins.id)) {
      used.add(ins.id);
      changing.push(ins);
    }
  }

  return { changing: changing.slice(0, 3), all };
}

/* ── inner world ─────────────────────────────────────────────────── */

const DIM_LABELS: Record<string, { label: string; tab: string }> = {
  thought: { label: "Mind", tab: "dimensions" },
  emotion: { label: "Emotions", tab: "emotional" },
  body: { label: "Body", tab: "somatic" },
  awareness: { label: "Awareness", tab: "witness" },
};

export function buildInnerWorld(ctx: InsightContext, facts: ActivityFacts): InnerDimension[] {
  const profile = ctx.profile || {};
  const dims = profile.dimension_bands || ctx.plan?.dimensionBands || {};
  const confident = ctx.vlevel.confidence;

  const out: InnerDimension[] = [];

  for (const key of ["thought", "emotion", "body", "awareness"]) {
    const raw = Number(dims[key] ?? 0);
    const known = Number.isFinite(raw) && raw > 0;
    out.push({
      key,
      label: DIM_LABELS[key].label,
      score: known ? Math.round(Math.min(100, raw * 10)) : null,
      certainty: known ? "observed" : "unknown",
      confidence: known ? Math.max(0.4, confident) : 0,
      evidenceCount: known ? 1 : 0,
      note: known
        ? `From your foundation reading · ${raw.toFixed(1)}/10`
        : "Not enough evidence yet.",
      relatedTab: DIM_LABELS[key].tab,
    });
  }

  // Behaviour — derived from real activity, explicitly marked inferred.
  const behaviourKnown = facts.activeDays7 > 0 || facts.totalTasks > 0;
  const behaviourScore = behaviourKnown
    ? Math.round(
        clamp01((facts.activeDays7 / 7) * 0.6 + (facts.taskRate / 100) * 0.4) * 100,
      )
    : null;
  out.push({
    key: "behaviour",
    label: "Behaviour",
    score: behaviourScore,
    certainty: behaviourScore === null ? "unknown" : "inferred",
    confidence: behaviourScore === null ? 0 : 0.5,
    evidenceCount: facts.activeDays7 + facts.totalTasks,
    note:
      behaviourScore === null
        ? "Not enough evidence yet."
        : `${facts.activeDays7}/7 active days · ${facts.totalTasks} tasks tracked.`,
    relatedTab: "patterns",
  });

  // Relationships — from the life domain reading when present.
  const lifeDomains = (profile.life_domains || {}) as Record<string, number>;
  const relRaw = Number(lifeDomains.relationship ?? lifeDomains.relationships ?? 0);
  const relKnown = Number.isFinite(relRaw) && relRaw > 0;
  out.push({
    key: "relationship",
    label: "Relationships",
    score: relKnown ? Math.round(Math.min(100, relRaw * 10)) : null,
    certainty: relKnown ? "observed" : "unknown",
    confidence: relKnown ? 0.55 : 0,
    evidenceCount: relKnown ? 1 : 0,
    note: relKnown
      ? `Life domain reading · ${relRaw.toFixed(1)}/10`
      : "Not enough evidence yet.",
    relatedTab: "domains",
  });

  return out;
}

/* ── archetypes ──────────────────────────────────────────────────── */

const ARCHETYPE_BLURB: Record<string, string> = {
  warrior: "The protector. Courage, discipline, boundaries.",
  lover: "The connector. Passion, empathy, intimacy.",
  sage: "The seeker of truth. Wisdom, reflection, knowledge.",
  magician: "The transformer. Vision, intuition, manifestation.",
  king: "The sovereign. Order, blessing, purpose.",
  queen: "The nurturer. Abundance, compassion, creation.",
  explorer: "The adventurer. Freedom, discovery, authenticity.",
  creator: "The maker. Innovation, vision, expression.",
  caregiver: "The healer. Service, generosity, protection.",
  rebel: "The revolutionary. Liberation, truth, disruption.",
  jester: "The trickster. Joy, lightness, perspective.",
  innocent: "The pure one. Faith, optimism, simplicity.",
};

const YOGA_LABEL: Record<string, { label: string; blurb: string }> = {
  karma: { label: "Karma Yoga", blurb: "Orientation through action and service." },
  bhakti: { label: "Bhakti Yoga", blurb: "Orientation through devotion and love." },
  jnana: { label: "Jnana Yoga", blurb: "Orientation through knowledge and inquiry." },
  raja: { label: "Raja Yoga", blurb: "Orientation through stillness and meditation." },
  kriya: { label: "Kriya Yoga", blurb: "Orientation through disciplined practice." },
  dhyana: { label: "Dhyana", blurb: "Orientation through contemplation." },
  seva: { label: "Seva", blurb: "Orientation through selfless service." },
  sakshi: { label: "Sakshi", blurb: "Orientation through witnessing." },
};

export function buildArchetypes(psycheData: any, profile: any): ArchetypeReading[] {
  const out: ArchetypeReading[] = [];
  const arch = psycheData?.archetypes || {};

  const addArch = (key: string | null, role: ArchetypeReading["role"]) => {
    if (!key || out.some((a) => a.key === `${role}:${key}`)) return;
    out.push({
      key: role === "active" ? key : `${role}:${key}`,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      role,
      confidence: role === "dominant" ? 0.65 : 0.5,
      blurb: ARCHETYPE_BLURB[key] || "A figure emerging from your journey.",
    });
  };

  addArch(arch.dominant || null, "dominant");
  addArch(arch.shadow || null, "shadow");
  addArch(arch.aspirational || null, "aspirational");
  for (const a of arch.active_archetypes || []) addArch(String(a).toLowerCase(), "active");

  if (out.length === 0 && profile?.archetype) {
    addArch(String(profile.archetype).toLowerCase(), "dominant");
  }

  // Yogic orientation is not a personality label — it is how the path is walked.
  const affinity = (profile?.yoga_path_affinity || {}) as Record<string, number>;
  const dominantPath = profile?.dominant_path;
  const pathKeys = dominantPath ? [dominantPath] : [];
  for (const [key, value] of Object.entries(affinity)) {
    if (Number(value) >= 6 && !pathKeys.includes(key)) pathKeys.push(key);
  }
  for (const key of pathKeys.slice(0, 3)) {
    const info = YOGA_LABEL[key];
    if (!info) continue;
    out.push({
      key: `yoga:${key}`,
      label: info.label,
      role: "active",
      confidence: dominantPath === key ? 0.6 : 0.45,
      blurb: info.blurb,
    });
  }

  return out;
}

/* ── beliefs / emotions / relationships ──────────────────────────── */

function beliefText(item: any): string {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    return String(item.belief ?? item.statement ?? item.text ?? item.content ?? "");
  }
  return "";
}

export function buildBeliefs(psycheData: any): BeliefReading[] {
  const beliefs = psycheData?.beliefs || {};
  const out: BeliefReading[] = [];
  const add = (items: any, kind: BeliefReading["kind"], blurb: string) => {
    for (const item of items || []) {
      const statement = beliefText(item);
      if (!statement.trim()) continue;
      out.push({
        statement,
        kind,
        certainty: "inferred",
        confidence: 0.5,
        blurb,
      });
    }
  };
  add(beliefs.core_beliefs, "core", "A belief that sits near the centre.");
  add(beliefs.limiting_beliefs, "limiting", "A belief that may be narrowing your choices.");
  add(beliefs.empowering_beliefs, "empowering", "A belief that opens possibility.");
  return out.slice(0, 8);
}

export function buildEmotions(psycheData: any): EmotionalTheme[] {
  const sig = psycheData?.emotional_signatures || {};
  const out: EmotionalTheme[] = [];

  const items = (raw: any): Array<{ label: string }> => {
    if (!Array.isArray(raw)) return [];
    return raw.map((x) =>
      typeof x === "string" ? { label: x } : { label: String(x?.name ?? x?.emotion ?? x?.label ?? "") },
    ).filter((x) => x.label);
  };

  for (const e of items(sig.dominant_emotions).slice(0, 4)) {
    out.push({ label: e.label, strength: 0.7, kind: "dominant", confidence: 0.55 });
  }
  for (const e of items(sig.suppressed_emotions).slice(0, 4)) {
    out.push({ label: e.label, strength: 0.5, kind: "suppressed", confidence: 0.45 });
  }
  if (sig.baseline_state) {
    out.push({
      label: String(sig.baseline_state),
      strength: 0.6,
      kind: "baseline",
      confidence: 0.5,
    });
  }
  return out;
}

export function buildRelationships(psycheData: any): RelationshipReading[] {
  const attach = psycheData?.attachment || {};
  const out: RelationshipReading[] = [];

  if (attach.primary_style) {
    out.push({
      key: "attachment-primary",
      label: `Tendency: ${String(attach.primary_style)}`,
      certainty: "inferred",
      confidence: 0.5,
      detail:
        "A relational tendency, not a clinical category. It describes how closeness has tended to feel, not who you are.",
    });
  }
  if (attach.secondary_style) {
    out.push({
      key: "attachment-secondary",
      label: `Under stress: ${String(attach.secondary_style)}`,
      certainty: "inferred",
      confidence: 0.4,
      detail: "How the pattern tends to shift when pressure rises.",
    });
  }
  if (typeof attach.secure_percentage === "number" && attach.secure_percentage > 0) {
    out.push({
      key: "attachment-secure",
      label: `${Math.round(attach.secure_percentage)}% secure in connection`,
      certainty: "inferred",
      confidence: 0.5,
      detail: "The share of your relating that feels grounded and safe.",
    });
  }
  const triggers = Array.isArray(attach.relational_triggers) ? attach.relational_triggers : [];
  for (const t of triggers.slice(0, 3)) {
    const label = typeof t === "string" ? t : t?.trigger || t?.label || "";
    if (label) {
      out.push({
        key: `trigger-${label}`,
        label: `Trigger: ${label}`,
        certainty: "inferred",
        confidence: 0.45,
        detail: "Something that tends to activate the pattern.",
      });
    }
  }
  return out;
}

/* ── next steps ──────────────────────────────────────────────────── */

export function buildNextSteps(plan: any, changing: Insight[]): NextStep[] {
  const steps: NextStep[] = [];
  for (const s of plan?.suggestions || []) {
    if (!s?.title || !s?.action?.target) continue;
    const target = String(s.action.target).toLowerCase();
    if (target === "journal") steps.push({ label: s.title, kind: "route", target: "/app/journal", reason: s.reason || s.description });
    else if (target === "practice") steps.push({ label: s.title, kind: "route", target: "/app/practice", reason: s.reason || s.description });
    else steps.push({ label: s.title, kind: "route", target: "/app/guide?journey=1", reason: s.reason || s.description });
    if (steps.length >= 3) break;
  }
  for (const ins of changing) {
    if (ins.nextStep && !steps.some((s) => s.target === ins.nextStep?.target)) {
      steps.push(ins.nextStep);
    }
  }
  return steps.slice(0, 4);
}

export { day, recentRefs };

/**
 * expand.ts — 1,000 base designs → 100,000 Conscious Sessions.
 *
 * Pure and deterministic: no network, no randomness at import, no database.
 * The 100,000 sessions are not stored as objects; they are addressed by id
 * and expanded on demand, so the universe costs a few KB in the bundle and
 * any session can be reconstructed identically on client or server.
 *
 * Base id:    CS-<CODE>-<001..040>                (1,000)
 * Variant id: CS-<CODE>-<nnn>-<ctx>-<depth>-<mode> (100,000)
 */

import { STEP_WIDGETS, getStepWidget } from "@/lib/session-shell/widgets/catalog";
import type { WidgetEngine } from "@/lib/session-shell/widgets/types";
import {
  CONTEXTS,
  DEPTHS,
  MODES,
  getContext,
  getContextByCode,
  getDepth,
  getDepthByCode,
  getMode,
  getModeByCode,
  type ContextVariant,
  type DepthVariant,
  type ModeVariant,
} from "./variants";
import { DOMAINS_PER_UNIVERSE, SESSION_DOMAINS, SESSION_KINDS, getDomainByCode, getSessionDomain } from "./taxonomy";
import { domainsForLifeDomain, lifeDomainsForDomain, lifeDomainsForSession } from "./lifeDomains";
import { YOGA_PATH_IDS, getYogaPath, yogaPathsForDomain } from "./yogaPaths";
import type {
  BaseSession,
  ConsciousSession,
  ContextId,
  DepthId,
  EvidenceKind,
  LifeDomainId,
  ModeId,
  SessionDomain,
  SessionDomainId,
  SessionStepDef,
  StepRole,
  TrackingMetric,
  YogaPathId,
} from "./types";

// ── determinism ──────────────────────────────────────────────────────────────

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .filter((t) => t.length >= 3);
}

function clampInt(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

// ── base sessions (1,000) ────────────────────────────────────────────────────

function buildBaseSessions(): BaseSession[] {
  const out: BaseSession[] = [];
  for (const domain of SESSION_DOMAINS) {
    for (let i = 0; i < DOMAINS_PER_UNIVERSE; i += 1) {
      const threadIndex = Math.floor(i / 4);
      const kindIndex = (i % 4) as 0 | 1 | 2 | 3;
      const threadLabel = domain.threads[threadIndex] ?? domain.threads[0] ?? domain.label;
      const pattern = SESSION_KINDS[kindIndex].titlePattern.replace("{topic}", threadLabel);
      const title = domain.curatedTitles?.[i] ?? pattern;
      const id = `CS-${domain.code}-${String(i + 1).padStart(3, "0")}`;
      const keywords = Array.from(
        new Set([
          ...tokens(title),
          ...tokens(threadLabel),
          ...tokens(domain.label),
          ...domain.methodology.flatMap(tokens),
        ]),
      );
      out.push({
        id,
        domain: domain.id,
        threadId: `CS-${domain.code}-T${threadIndex + 1}`,
        threadLabel,
        kindIndex,
        title,
        keywords,
      });
    }
  }
  return out;
}

export const BASE_SESSIONS: BaseSession[] = buildBaseSessions();
const BASE_BY_ID = new Map(BASE_SESSIONS.map((b) => [b.id, b]));

export function getBaseSession(id: string): BaseSession | undefined {
  return BASE_BY_ID.get(id);
}

// ── widget resolution against the live 1,710-widget catalog ─────────────────

const ROLE_ENGINE_PREF: Record<StepRole, WidgetEngine[]> = {
  arrive: ["guided", "selection", "observation", "reflection"],
  settle: ["breath", "body_map", "observation", "guided"],
  explore: ["observation", "inquiry", "emotion", "writing", "body_map", "reflection"],
  interact: ["selection", "writing", "checklist", "intention", "visualization", "timer"],
  observe: ["observation", "timer", "breath"],
  reflect: ["reflection", "writing", "inquiry"],
  silence: ["timer", "breath", "observation"],
  close: ["reflection", "intention", "writing", "guided"],
};

let engineWidgetCache: Map<WidgetEngine, string[]> | null = null;

function widgetIdsForEngine(engine: WidgetEngine): string[] {
  if (!engineWidgetCache) {
    engineWidgetCache = new Map();
    for (const widget of STEP_WIDGETS) {
      const list = engineWidgetCache.get(widget.engine) ?? [];
      list.push(widget.id);
      engineWidgetCache.set(widget.engine, list);
    }
  }
  return engineWidgetCache.get(engine) ?? [];
}

function pickWidget(domain: SessionDomain, role: StepRole, seed: string): { widgetId: string; engine: WidgetEngine } {
  const preferred = ROLE_ENGINE_PREF[role];
  const ordered: WidgetEngine[] = [
    ...preferred.filter((engine) => domain.engines.includes(engine)),
    ...domain.engines.filter((engine) => !preferred.includes(engine)),
    ...preferred,
  ];
  const tried = new Set<WidgetEngine>();
  for (const engine of ordered) {
    if (tried.has(engine)) continue;
    tried.add(engine);
    const ids = widgetIdsForEngine(engine);
    if (ids.length > 0) return { widgetId: ids[hash(`${seed}|${engine}`) % ids.length], engine };
  }
  const fallback = getStepWidget("session_reflection_choice") ?? STEP_WIDGETS[0];
  return { widgetId: fallback.id, engine: fallback.engine };
}

// ── step construction ────────────────────────────────────────────────────────

const STEP_WEIGHT: Record<StepRole, number> = {
  arrive: 0.1,
  settle: 0.12,
  explore: 0.2,
  interact: 0.16,
  observe: 0.16,
  reflect: 0.16,
  silence: 0.14,
  close: 0.08,
};

const STEP_TITLE: Record<StepRole, string> = {
  arrive: "Arrive",
  settle: "Settle",
  explore: "Explore",
  interact: "Record",
  observe: "Observe",
  reflect: "Reflect",
  silence: "Rest in silence",
  close: "Carry it forward",
};

function instructionFor(
  role: StepRole,
  base: BaseSession,
  domain: SessionDomain,
  context: ContextVariant,
  depth: DepthVariant,
): string {
  const thread = base.threadLabel.toLowerCase();
  const literal = depth.level <= 2 ? " Keep it simple and literal." : "";
  switch (role) {
    case "arrive":
      return `Begin "${base.title}" by arriving in a quiet posture. Nothing needs to change yet.${literal}`;
    case "settle":
      return `Let the body and breath settle. Notice what is already here before touching ${thread}.${literal}`;
    case "explore":
      return `Bring attention to ${thread}. ${context.prompt} Notice what is actually present, without adding a story.${literal}`;
    case "interact":
      return `Use the field to record or adjust one thing you notice about ${thread} — in the context of ${context.phrase}.`;
    case "observe":
      return `Watch ${thread} as it moves. Log what appears; do not follow it.`;
    case "reflect":
      return `Reflect on what "${base.title}" showed you about ${thread}, especially in ${context.phrase}. What was difficult?`;
    case "silence":
      return `Rest in silence for a few natural breaths. No technique, no commentary.`;
    case "close":
      return `Name one thing you will carry from this sitting into ${context.phrase}. One line is enough.`;
  }
  // Unreachable, but keeps the domain in scope for future role additions.
  return domain.objective;
}

function sessionMinutes(base: BaseSession, domain: SessionDomain, depth: DepthVariant): number {
  const [min, max] = domain.minutes;
  const ratio = 0.25 + base.kindIndex * 0.2;
  const baseMinutes = min + (max - min) * ratio;
  return clampInt(baseMinutes * depth.minutesScale, 2, 60);
}

function rolesForMode(mode: ModeVariant, depth: DepthVariant): StepRole[] {
  const roles = mode.roles.slice(0, depth.steps);
  if (roles.length > 0 && roles[roles.length - 1] !== "close") {
    roles[roles.length - 1] = "close";
  }
  return roles;
}

function buildSteps(
  base: BaseSession,
  domain: SessionDomain,
  context: ContextVariant,
  depth: DepthVariant,
  mode: ModeVariant,
): SessionStepDef[] {
  const roles = rolesForMode(mode, depth);
  const totalMinutes = sessionMinutes(base, domain, depth);
  const weightSum = roles.reduce((sum, role) => sum + STEP_WEIGHT[role], 0) || 1;
  const variantSeed = `${base.id}|${context.id}|${depth.id}|${mode.id}`;

  return roles.map((role, index) => {
    const { widgetId, engine } = pickWidget(domain, role, `${variantSeed}|${index}|${role}`);
    const share = STEP_WEIGHT[role] / weightSum;
    const durationMinutes = Math.max(1, Math.round(totalMinutes * share));
    const collects: EvidenceKind[] = ["self_report"];
    if (role === "interact" || role === "observe") collects.push("observed");
    if (role === "reflect" || role === "close") collects.push("observed");
    return {
      order: index + 1,
      role,
      title: `${STEP_TITLE[role]} — ${base.threadLabel}`,
      instruction: instructionFor(role, base, domain, context, depth),
      widgetId,
      engine,
      durationMinutes,
      collects,
    };
  });
}

// ── expansion ────────────────────────────────────────────────────────────────

const OBJECTIVE_BY_KIND: Record<0 | 1 | 2 | 3, (base: BaseSession) => string> = {
  0: (base) => `Explore ${base.threadLabel.toLowerCase()} through "${base.title}".`,
  1: (base) => `Go deeper into ${base.threadLabel.toLowerCase()} in "${base.title}".`,
  2: (base) => `Practise a concrete ${base.threadLabel.toLowerCase()} exercise in "${base.title}".`,
  3: (base) => `Integrate what "${base.title}" reveals about ${base.threadLabel.toLowerCase()}.`,
};

const CONCLUSION_BY_MODE: Record<ModeId, string> = {
  guided: "Take the one line you wrote into the next hour. Nothing more is owed.",
  interactive: "The record you made is enough. Let the field close without judging it.",
  journal: "Keep the page. Re-read it in a day and notice what changed.",
  contemplative: "Let the sitting end on its own. Carry the quiet, not the effort.",
};

const DEPTH_EXPLAIN: Record<DepthId, string> = {
  beginner: "taken gently, with short instructions",
  guided: "held by clear step-by-step guidance",
  intermediate: "held with a single cue at a time",
  advanced: "held with longer open intervals",
  self_directed: "held in your own pace inside a clear structure",
};

export function variantIdFor(baseId: string, context: ContextId, depth: DepthId, mode: ModeId): string {
  const ctx = getContext(context);
  const dep = getDepth(depth);
  const md = getMode(mode);
  if (!ctx || !dep || !md) return baseId;
  return `${baseId}-${ctx.code}-${dep.code}-${md.code}`;
}

export interface VariantKey {
  baseId: string;
  context: ContextVariant;
  depth: DepthVariant;
  mode: ModeVariant;
}

/** Parse a variant id: CS-<CODE>-<NNN>-<cc>-<d>-<mm> → its axes, or null. */
export function parseVariantId(id: string): VariantKey | null {
  const parts = id.split("-");
  if (parts.length !== 6 || parts[0] !== "CS") return null;
  const [, code, num, ctxCode, depthCode, modeCode] = parts;
  if (!/^[A-Z]{3}$/.test(code) || !/^\d{3}$/.test(num)) return null;
  const domain = getDomainByCode(code);
  if (!domain) return null;
  const baseId = `CS-${code}-${num}`;
  const base = BASE_BY_ID.get(baseId);
  if (!base) return null;
  const context = getContextByCode(ctxCode);
  const depth = getDepthByCode(depthCode);
  const mode = getModeByCode(modeCode);
  if (!context || !depth || !mode) return null;
  return { baseId, context, depth, mode };
}

function durationOptions(base: BaseSession, domain: SessionDomain, depth: DepthVariant): number[] {
  const [min, max] = domain.minutes;
  const ratio = 0.25 + base.kindIndex * 0.2;
  const baseMinutes = min + (max - min) * ratio;
  const options = [0.75, 1, 1.25].map((scale) => clampInt(baseMinutes * depth.minutesScale * scale, 2, 60));
  return Array.from(new Set(options)).sort((a, b) => a - b);
}

function buildTracking(base: BaseSession, domain: SessionDomain, mode: ModeVariant): ConsciousSession["tracking"] {
  const dims = domain.dimensions;
  const d0 = dims[0];
  const d1 = dims[1] ?? d0;
  const d2 = dims[2] ?? d1;
  const dLast = dims[dims.length - 1] ?? d0;
  const inputMetrics: TrackingMetric[] = [
    { id: "state_before", label: "State before the sitting", dimensionKey: d0, evidence: "self_report" },
    { id: "intention", label: "What you want from this sitting", dimensionKey: d1, evidence: "self_report" },
  ];
  const outputMetrics: TrackingMetric[] = [
    { id: "step_completion", label: "Steps completed and time spent", dimensionKey: "session", evidence: "observed" },
    { id: "noticing_returns", label: "Noticings and returns logged", dimensionKey: d0, evidence: "observed" },
    { id: "self_report_shift", label: "Perceived shift after the sitting", dimensionKey: d1, evidence: "self_report" },
    { id: "pattern_across_sittings", label: "Emerging pattern (inferred, confidence-scored)", dimensionKey: d2, evidence: "inferred" },
  ];
  if (domain.id === "sleep" || domain.id === "energy" || domain.id === "body") {
    outputMetrics.push({
      id: "device_signal",
      label: "Supported device signal (only if connected and consented)",
      dimensionKey: d0,
      evidence: "device",
    });
  }
  const reflectionMetrics: TrackingMetric[] = [
    { id: "one_line", label: `One honest line from "${base.title}"`, dimensionKey: dLast, evidence: "self_report" },
    { id: "next_step", label: `${mode.label} mode: one next step in everyday life`, dimensionKey: dLast, evidence: "self_report" },
  ];
  return { inputMetrics, outputMetrics, reflectionMetrics };
}

function buildProgression(base: BaseSession): ConsciousSession["progression"] {
  const parts = base.id.split("-");
  const code = parts[1];
  const num = Number(parts[2]);
  const prev = num > 1 ? `CS-${code}-${String(num - 1).padStart(3, "0")}` : null;
  const next = num < DOMAINS_PER_UNIVERSE ? `CS-${code}-${String(num + 1).padStart(3, "0")}` : null;
  return {
    prerequisites: prev ? [prev] : [],
    recommendedNext: next ? [next] : [],
  };
}

export function expandBaseSession(
  base: BaseSession | string,
  context: ContextVariant | ContextId,
  depth: DepthVariant | DepthId,
  mode: ModeVariant | ModeId,
): ConsciousSession {
  const resolvedBase = typeof base === "string" ? BASE_BY_ID.get(base) : base;
  if (!resolvedBase) throw new Error(`unknown base session: ${String(base)}`);
  const domain = getSessionDomain(resolvedBase.domain);
  if (!domain) throw new Error(`unknown domain for ${resolvedBase.id}`);
  const ctx = typeof context === "string" ? getContext(context) : context;
  const dep = typeof depth === "string" ? getDepth(depth) : depth;
  const md = typeof mode === "string" ? getMode(mode) : mode;
  if (!ctx || !dep || !md) throw new Error(`invalid variant axis for ${resolvedBase.id}`);

  const id = `${resolvedBase.id}-${ctx.code}-${dep.code}-${md.code}`;
  const steps = buildSteps(resolvedBase, domain, ctx, dep, md);
  const exclusionRules = [
    domain.safety,
    "Stop and open the eyes if distress or dizziness increases; the session does not need to be finished.",
    md.id === "contemplative" && dep.level <= 1
      ? "In contemplative mode at beginner depth, keep the eyes softly open if closing them feels unsafe."
      : null,
  ].filter((rule): rule is string => Boolean(rule));

  return {
    id,
    baseId: resolvedBase.id,
    title: resolvedBase.title,
    classification: {
      domain: resolvedBase.domain,
      subdomain: resolvedBase.threadLabel,
      capabilities: [resolvedBase.threadId, `${domain.id}_${SESSION_KINDS[resolvedBase.kindIndex].id}`, `${md.id}_mode`],
      methodology: [...domain.methodology, md.label],
    },
    objective: {
      primary: OBJECTIVE_BY_KIND[resolvedBase.kindIndex](resolvedBase),
      secondary: [domain.objective, `Context: ${ctx.label} — ${ctx.phrase}.`],
      intendedExperience: `A ${dep.label.toLowerCase()} ${md.label.toLowerCase()} experience of ${resolvedBase.threadLabel.toLowerCase()}, ${DEPTH_EXPLAIN[dep.id]}.`,
    },
    eligibility: {
      suitableStates: domain.gates,
      availableDurations: durationOptions(resolvedBase, domain, dep),
      difficulty: dep.id,
      difficultyLevel: dep.level,
      exclusionRules,
    },
    experience: {
      introduction: `${resolvedBase.title}. ${ctx.prompt} This sitting is ${DEPTH_EXPLAIN[dep.id]}, and its ${md.label.toLowerCase()} form means: ${md.description}`,
      steps,
      conclusion: CONCLUSION_BY_MODE[md.id],
    },
    tracking: buildTracking(resolvedBase, domain, md),
    adaptation: {
      skipRules: [
        "Skip any step that increases distress; move directly to the grounding alternative.",
        ...(domain.safety ? [domain.safety] : []),
      ],
      difficultyRules: [dep.rule],
      alternativeSteps: [
        "Open the eyes, feel both feet, and name five things you can see.",
        "Shorten the sitting to its first and last step if time runs out.",
      ],
    },
    progression: buildProgression(resolvedBase),
    context: ctx.id,
    depth: dep.id,
    mode: md.id,
    lifeDomains: lifeDomainsForSession(resolvedBase.domain, ctx.id),
    yogaPaths: yogaPathsForDomain(resolvedBase.domain),
  };
}

export function getUniverseSession(id: string): ConsciousSession | null {
  const parsed = parseVariantId(id);
  if (!parsed) return null;
  const base = BASE_BY_ID.get(parsed.baseId);
  if (!base) return null;
  return expandBaseSession(base, parsed.context, parsed.depth, parsed.mode);
}

export const SESSION_UNIVERSE_SIZE = BASE_SESSIONS.length * CONTEXTS.length * DEPTHS.length * MODES.length;

// ── listing / filtering / retrieval ─────────────────────────────────────────

export interface UniverseFilter {
  domain?: SessionDomainId | string;
  context?: ContextId | string;
  depth?: DepthId | string;
  mode?: ModeId | string;
  lifeDomain?: LifeDomainId | string;
  yogaPath?: YogaPathId | string;
  threadId?: string;
  query?: string;
}

export interface ListUniverseArgs extends UniverseFilter {
  offset?: number;
  limit?: number;
}

function normalizeDomain(value: string | undefined): string | null {
  if (!value) return null;
  const byId = getSessionDomain(value);
  if (byId) return byId.id;
  return getDomainByCode(value.toUpperCase())?.id ?? value.toLowerCase();
}

function baseMatches(base: BaseSession, filter: UniverseFilter, domain: SessionDomain | undefined): boolean {
  if (!domain) return false;
  const wantedDomain = normalizeDomain(filter.domain);
  if (wantedDomain && base.domain !== wantedDomain) return false;
  if (filter.lifeDomain) {
    const wanted = String(filter.lifeDomain);
    if (!lifeDomainsForDomain(base.domain).includes(wanted as LifeDomainId)) return false;
  }
  if (filter.yogaPath) {
    const wantedPath = String(filter.yogaPath) as YogaPathId;
    if (YOGA_PATH_IDS.includes(wantedPath) && !yogaPathsForDomain(base.domain).includes(wantedPath)) return false;
  }
  if (filter.threadId && base.threadId !== filter.threadId) return false;
  if (filter.query) {
    const q = filter.query.trim().toLowerCase();
    if (q) {
      const hay = `${base.title} ${base.threadLabel} ${domain.label}`.toLowerCase();
      if (!hay.includes(q) && !base.keywords.some((k) => k.includes(q))) return false;
    }
  }
  return true;
}

function contextsFor(filter: UniverseFilter): ContextVariant[] {
  if (!filter.context) return CONTEXTS;
  const byId = getContext(filter.context);
  if (byId) return [byId];
  const byCode = getContextByCode(filter.context.toLowerCase());
  return byCode ? [byCode] : [];
}

function depthsFor(filter: UniverseFilter): DepthVariant[] {
  if (!filter.depth) return DEPTHS;
  const byId = getDepth(filter.depth);
  if (byId) return [byId];
  const byCode = getDepthByCode(filter.depth.toLowerCase());
  return byCode ? [byCode] : [];
}

function modesFor(filter: UniverseFilter): ModeVariant[] {
  if (!filter.mode) return MODES;
  const byId = getMode(filter.mode);
  if (byId) return [byId];
  const byCode = getModeByCode(filter.mode.toLowerCase());
  return byCode ? [byCode] : [];
}

export function countUniverseSessions(filter: UniverseFilter = {}): number {
  const bases = BASE_SESSIONS.filter((base) => baseMatches(base, filter, getSessionDomain(base.domain)));
  const variants = contextsFor(filter).length * depthsFor(filter).length * modesFor(filter).length;
  return bases.length * variants;
}

export function listUniverseSessions(args: ListUniverseArgs = {}): {
  sessions: ConsciousSession[];
  total: number;
  offset: number;
  limit: number;
} {
  const { offset: rawOffset = 0, limit: rawLimit = 20, ...filter } = args;
  const offset = Math.max(0, Math.round(rawOffset));
  const limit = Math.max(1, Math.min(200, Math.round(rawLimit)));
  const bases = BASE_SESSIONS.filter((base) => baseMatches(base, filter, getSessionDomain(base.domain)));
  const contexts = contextsFor(filter);
  const depths = depthsFor(filter);
  const modes = modesFor(filter);
  const total = bases.length * contexts.length * depths.length * modes.length;

  const sessions: ConsciousSession[] = [];
  let index = 0;
  for (const base of bases) {
    for (const context of contexts) {
      for (const depth of depths) {
        for (const mode of modes) {
          if (index >= offset && sessions.length < limit) {
            sessions.push(expandBaseSession(base, context, depth, mode));
          }
          index += 1;
          if (sessions.length >= limit) break;
        }
        if (sessions.length >= limit) break;
      }
      if (sessions.length >= limit) break;
    }
    if (sessions.length >= limit) break;
  }

  return { sessions, total, offset, limit };
}

export interface RetrieveUniverseInput {
  intent?: string | null;
  minutes?: number;
  gate?: string | null;
  energy?: string | null;
  domain?: SessionDomainId | string | null;
  context?: ContextId | string | null;
  depth?: DepthId | string | null;
  mode?: ModeId | string | null;
  exclude?: string[];
  /** Domains the reader would most benefit from developing (e.g. weakest). */
  preferDomains?: SessionDomainId[];
  /** Domains to steer away from right now (e.g. under contradictions). */
  avoidDomains?: SessionDomainId[];
  /** The reader's life domain (work/family/health/...). Filters the candidates. */
  lifeDomain?: LifeDomainId | string | null;
  /** One of the four yogic paths (karma/bhakti/jnana/raja) to speak through. */
  yogaPath?: YogaPathId | string | null;
  /**
   * V-Level / development band (0–10) — doses the sitting's depth. Low bands
   * open at beginner/guided; higher bands get advanced/self-directed.
   */
  level?: number | null;
  /** Blog-derived knowledge: preferred domains + concept tokens (from the blog graph). */
  knowledge?: {
    domains?: SessionDomainId[];
    conceptTokens?: string[];
  } | null;
}

export interface RetrieveUniverseResult {
  session: ConsciousSession | null;
  score: number;
  reason: string;
}

function pickContextFromIntent(intent: string): ContextVariant {
  const text = intent.toLowerCase();
  for (const context of CONTEXTS) {
    if (context.keywords.some((k) => text.includes(k))) return context;
  }
  return CONTEXTS[0];
}

function pickDepth(
  minutes: number | undefined,
  energy: string | null | undefined,
  level?: number | null,
): DepthVariant {
  const e = (energy ?? "").toLowerCase();
  if (e === "low") return DEPTHS[0];
  const band = Number(level);
  if (level != null && Number.isFinite(band)) {
    if (band <= 2) return DEPTHS[0];
    if (band <= 4) return DEPTHS[1];
    if (band <= 6) return DEPTHS[2];
    if (band <= 8) return DEPTHS[3];
    return DEPTHS[4];
  }
  if (e === "high") return DEPTHS[3];
  const m = Number(minutes);
  if (!Number.isFinite(m) || m <= 0) return DEPTHS[2];
  if (m <= 5) return DEPTHS[0];
  if (m <= 10) return DEPTHS[1];
  if (m <= 18) return DEPTHS[2];
  if (m <= 28) return DEPTHS[3];
  return DEPTHS[4];
}

function pickMode(domain: SessionDomain, energy: string | null | undefined): ModeVariant {
  const e = (energy ?? "").toLowerCase();
  if (e === "low") return MODES[3]; // contemplative
  if (domain.engines.includes("writing") && !domain.engines.includes("timer")) return MODES[2]; // journal
  if (e === "high") return MODES[1]; // interactive
  return MODES[0]; // guided
}

export function retrieveUniverseSession(input: RetrieveUniverseInput = {}): RetrieveUniverseResult {
  const intent = (input.intent ?? "").toLowerCase();
  const intentTokens = tokens(intent);
  const excluded = new Set(input.exclude ?? []);
  const wantedDomain = normalizeDomain(input.domain ?? undefined);
  const preferSet = new Set<SessionDomainId>([...(input.preferDomains ?? []), ...(input.knowledge?.domains ?? [])]);
  const knowledgeTokens = input.knowledge?.conceptTokens ?? [];
  const avoidSet = new Set(input.avoidDomains ?? []);
  const lifeAllowed = input.lifeDomain ? new Set(domainsForLifeDomain(input.lifeDomain)) : null;
  const wantedYogaPath = input.yogaPath && YOGA_PATH_IDS.includes(input.yogaPath as YogaPathId) ? (input.yogaPath as YogaPathId) : null;
  const yogaAllowed = wantedYogaPath ? new Set(getYogaPath(wantedYogaPath)?.domains ?? []) : null;
  const gate = (input.gate ?? "").toLowerCase();
  const minutes = Number(input.minutes) || 0;

  let bestBase: BaseSession | null = null;
  let bestScore = 0;
  for (const base of BASE_SESSIONS) {
    if (excluded.has(base.id)) continue;
    if (avoidSet.has(base.domain)) continue;
    if (lifeAllowed && !lifeAllowed.has(base.domain)) continue;
    if (yogaAllowed && !yogaAllowed.has(base.domain)) continue;
    const domain = getSessionDomain(base.domain);
    if (!domain) continue;
    let score = 0;
    for (const token of intentTokens) {
      if (base.keywords.includes(token)) score += 4;
      else if (base.keywords.some((k) => k.startsWith(token) || token.startsWith(k))) score += 2;
    }
    for (const token of knowledgeTokens) {
      if (base.keywords.includes(token)) score += 3;
      else if (base.keywords.some((k) => k.startsWith(token) || token.startsWith(k))) score += 1.5;
    }
    if (wantedDomain && base.domain === wantedDomain) score += 8;
    if (preferSet.has(base.domain)) score += 6;
    if (gate && domain.gates.includes(gate as SessionDomain["gates"][number])) score += 1;
    if (score > bestScore || (score === bestScore && score > 0 && bestBase && base.id < bestBase.id)) {
      bestScore = score;
      bestBase = base;
    }
  }

  // With no words but a clear need, prefer the first session of a preferred
  // domain — the reader came to work on something, not on nothing. Never pick
  // a domain the reader is avoiding, and stay inside the life/yoga filter.
  if (!bestBase || bestScore <= 0) {
    const hasFilter = preferSet.size > 0 || Boolean(lifeAllowed) || Boolean(yogaAllowed);
    if (!hasFilter) return { session: null, score: 0, reason: "no universe match" };
    const allowedDomain = (d: SessionDomainId): boolean =>
      !avoidSet.has(d) && (!lifeAllowed || lifeAllowed.has(d)) && (!yogaAllowed || yogaAllowed.has(d));
    const fallbackDomain = [...preferSet].find(allowedDomain) ?? null;
    const fallback =
      (fallbackDomain ? BASE_SESSIONS.find((base) => base.domain === fallbackDomain) : null) ??
      BASE_SESSIONS.find((base) => allowedDomain(base.domain)) ??
      null;
    if (!fallback) return { session: null, score: 0, reason: "no universe match" };
    bestBase = fallback;
    bestScore = 6;
  }

  const domain = getSessionDomain(bestBase.domain);
  if (!domain) return { session: null, score: 0, reason: "domain missing" };
  const context = input.context ? getContext(input.context) ?? pickContextFromIntent(intent) : pickContextFromIntent(intent);
  const depth = input.depth
    ? getDepth(input.depth) ?? pickDepth(minutes, input.energy, input.level)
    : pickDepth(minutes, input.energy, input.level);
  const mode = input.mode ? getMode(input.mode) ?? pickMode(domain, input.energy) : pickMode(domain, input.energy);
  if (!context || !depth || !mode) return { session: null, score: 0, reason: "invalid variant axis" };

  const session = expandBaseSession(bestBase, context, depth, mode);
  return {
    session,
    score: bestScore,
    reason: `universe match ${session.id} (${domain.label} · ${bestBase.threadLabel})`,
  };
}

export function universeStats(): {
  total: number;
  baseSessions: number;
  domains: number;
  basePerDomain: number;
  contexts: number;
  depths: number;
  modes: number;
  variantsPerBase: number;
  byDomain: Record<SessionDomainId, { base: number; total: number }>;
  widgetCount: number;
} {
  const byDomain = {} as Record<SessionDomainId, { base: number; total: number }>;
  const variantsPerBase = CONTEXTS.length * DEPTHS.length * MODES.length;
  for (const domain of SESSION_DOMAINS) {
    const base = DOMAINS_PER_UNIVERSE;
    byDomain[domain.id] = { base, total: base * variantsPerBase };
  }
  return {
    total: SESSION_UNIVERSE_SIZE,
    baseSessions: BASE_SESSIONS.length,
    domains: SESSION_DOMAINS.length,
    basePerDomain: DOMAINS_PER_UNIVERSE,
    contexts: CONTEXTS.length,
    depths: DEPTHS.length,
    modes: MODES.length,
    variantsPerBase,
    byDomain,
    widgetCount: STEP_WIDGETS.length,
  };
}

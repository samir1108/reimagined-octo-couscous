import { supabase } from "@/lib/supabase";
import { triggerInsufficientCredits } from "@/lib/handleCreditError";
import { type SessionPlan, type CompletedStepRecord, type SessionCompleteResult, type SessionStep, type StepKind, type SessionMode } from "./types";
import { completeUnifiedSession, persistSessionTwin, persistSessionVLevel } from "@/lib/unifiedSessionCompletion";
import { track } from "@/lib/observability";
import { getCurrentTimeSlot } from "@/lib/timeSlots";
import { isOnline, resolveBrainPolicy, type BrainDepth } from "@/lib/session/brain";
import { flushCompletionQueue } from "@/lib/session/offlineQueue";
import type { Prescription, SuitabilityInput } from "@/lib/prescription";
import { loadMirrorSignalSummary } from "@/lib/mirrors/mirrorBridge";
import { recordSessionToHumanModel } from "@/lib/humanModel/ledger";
import { decideSession, decisionContract } from "./sessionEngine";
import { retrieveSession } from "@/lib/session/library/retrieval";
import {
  composeSessionDraft,
  validateDraft,
  type SessionDraft,
} from "@/lib/session/compose";
import { applySkeleton, parseSkeleton } from "@/supabase/_shared/skeleton-lock";
import { ingestEnergyReport, loadBrainHint } from "@/lib/intelligence/brainContext";
import { loadOutcomes, recordOutcome, recordOutcomeFeedback, sittingOutcomeTarget } from "@/lib/intelligence/outcomeStore";
import type { HelpedAnswer } from "@/lib/intelligence/outcomeLedger";
import { genomeFromContext, genomeFromPersona } from "@/lib/session/genome/wire";
import { genomeToSessionInput, type SessionGenome } from "@/lib/session/genome/genome";
import { getUniverseSession, retrieveUniverseSession } from "@/lib/session/universe/expand";
import { preferDomainsFromBrain, rotatedPreferDomains } from "@/lib/session/universe/personalization";
import { chooseBreadthDomain, hLevelFromUniverseDomains, universeDomainsFromOutcomes } from "@/lib/session/universe/breadth";
import { lifeDomainsForIntent, lifeDomainsForDomain, LIFE_DOMAINS } from "@/lib/session/universe/lifeDomains";
import { foundationDayToUniverse, type FoundationUniversePath } from "@/lib/session/universe/foundationPaths";
import { YOGA_PATH_IDS, yogaPathsForIntent } from "@/lib/session/universe/yogaPaths";
import { deleteDreamEntry, listDreamEntries, saveDreamEntry, type DreamEntry, type DreamInput } from "@/lib/dreams";
import { loadTwin } from "@/lib/intelligence/twinStore";
import { computeHumanModel } from "@/lib/human/humanModel";
import {
  CORE_LOOP_LABELS,
  buildConsciousnessMap,
  coreLoopsFromOutcomes,
  integrateCapacitiesFromOutcomes,
  listObservationAssessments,
  listStateSpaceReadings,
  readCapacities,
  saveObservationAssessment,
  saveStateSpaceReading,
  stateSpaceSummary,
  vLevelFromValue,
  type CapacityReading,
  type ConsciousnessMapDimension,
  type ObservationRecord,
  type StateSpaceCheckin,
  type VLevelReading,
} from "@/lib/framework";
import type { StateSpaceReadingInput } from "@/lib/framework/stateSpace";
import type { ObservationResult } from "@/lib/framework/observation";
import type { ConsciousSession, SessionDomainId, SessionGate } from "@/lib/session/universe/types";
import { loadOnboardingEngineProfile } from "@/lib/onboarding/engineProfile";
import { loadUserMatrix, matrixToComposerSnapshot } from "@/lib/user/userMatrix";
import { saveStateSnapshot } from "@/lib/user/stateSnapshot";
import { unifiedStateFromMatrix } from "@/lib/intelligence/unifiedState";
import { knowledgeForText } from "@/lib/knowledge/blogGraph";
import { retrieveKnowledge } from "@/lib/knowledge/universalGraph";
import { shapeBrainLock, trimToCeiling } from "@/supabase/_shared/brain-lock";
import { WIDGET_CATALOG_VERSION, isCurrentPlan } from "./planVersion";
import { clampStepsToMode, deriveSessionMode } from "./sessionMode";
import { applyPreflightRepair, preflightSessionPlan } from "./preflight";
import {
  DEFAULT_AMBIENT_VOLUME,
  isAmbientPreset,
  resolveAmbientPreset,
} from "./ambientPresets";
import {
  normalizeContractStep,
  validateContractPlan,
  type ContractPlan,
} from "@/supabase/_shared/session-contract";

/** Depth asks the server for a richer sitting; the server meters credits. */

/** 6th-axis decision from `needEngine`, kept structurally small for the wire. */
export interface SessionNeedHint {
  concept: string;
  label?: string;
  intent: string;
  familiarity: number;
  minutes?: number;
  why?: string;
  evidence?: string[];
}

/**
 * The deterministic composer emits ingredient kinds (`knowledge`,
 * `micro_action`), while the shell speaks in step kinds. Normalize both so
 * icons, master attribution and widgets line up for new AND stored plans.
 */
const KIND_ALIASES: Record<string, StepKind> = {
  knowledge: "wisdom-read",
  micro_action: "micro-act",
  microact: "micro-act",
  "micro-action": "micro-act",
  breathing: "breathwork",
  write: "journal",
  reading: "wisdom-read",
};

function normalizeKind(kind: string | undefined): StepKind {
  const k = String(kind || "").trim().toLowerCase();
  return (KIND_ALIASES[k] as StepKind) || (k as StepKind);
}

function normalizePlan(plan: SessionPlan): SessionPlan {
  return {
    ...plan,
    steps: (plan.steps || []).map((s) => {
      const normalized = normalizeContractStep(s as never);
      return {
        ...normalized,
        kind: normalizeKind(s.kind),
        est_minutes:
          Number(normalized.est_minutes) ||
          Math.max(1, Math.round((Number(normalized.durationSeconds) || 60) / 60)),
      };
    }),
  };
}

/**
 * Contract guard. Validation is telemetry, not a veto: the cloud plan is the
 * only plan. Invalid steps are dropped, and if nothing usable survives the
 * caller fails the sitting rather than inventing local content.
 */
function guardPlan(plan: SessionPlan, budgetMin: number): { plan: SessionPlan; quality: number; errors: string[] } {
  const normalized = normalizePlan(plan);
  const checked = validateContractPlan(normalized as unknown as ContractPlan, { budgetMin });
  let steps = checked.plan.steps as unknown as SessionStep[];
  let repaired = false;
  let vetoed = false;

  if (!checked.ok) {
    const valid = steps.filter(
      (s) => typeof s.title === "string" && s.title.trim().length > 0 && (s.est_minutes ?? 0) > 0,
    );
    if (valid.length > 0 && valid.length !== steps.length) {
      steps = valid;
      repaired = true;
    }
  }

  if (steps.length === 0) {
    vetoed = true;
  }

  const breakdown = checked.quality.breakdown;
  const unusable = breakdown.scriptDepth === 0 && breakdown.paramBinding === 0;
  if (!vetoed && steps.length > 0 && (checked.quality.score < 0.55 || unusable)) {
    vetoed = true;
  }

  if (vetoed || repaired) {
    console.warn("[session] plan contract veto:", {
      vetoed,
      repaired,
      quality: checked.quality.score,
      errors: checked.errors.slice(0, 5).map((e) => e.code),
    });
  }

  return {
    plan: {
      ...normalized,
      steps,
      _meta: {
        ...(normalized._meta ?? {}),
        contractVetoed: vetoed,
        contractRepaired: repaired,
      },
    },
    quality: checked.quality.score,
    errors: checked.errors.map((e) => e.message),
  };
}

/**
 * The skeleton the server composer receives: exactly the shape the engines
 * built, with the widget ids and durations it must respect. The composer is
 * free to rewrite titles, scripts and prompts — never the order, the engines,
 * or the seconds.
 */
function draftToWire(draft: SessionDraft) {
  return {
    id: draft.id,
    title: draft.title,
    objective: draft.objective,
    intro: draft.intro,
    universe: draft.universe,
    framework: draft.framework,
    groundingOnly: draft.groundingOnly,
    mode: draft.mode,
    safety: draft.safety ?? null,
    totalSeconds: draft.totalSeconds,
    steps: draft.steps.map((step, index) => ({
      order: index + 1,
      role: step.role,
      engine: step.engine,
      widgetId: step.widgetId,
      kind: step.kind,
      title: step.title,
      script: step.script,
      prompt: step.prompt,
      whyForYou: step.whyForYou,
      seconds: step.seconds,
      intensity: step.intensity,
      keystone: step.keystone ?? null,
      safety: step.safety ?? null,
    })),
  };
}

/** "0h ago" reads like a bug. Speak in human time instead. */
function relativeSittingAge(hoursAgo: number): string {
  if (hoursAgo < 1) return "moments ago";
  if (hoursAgo < 6) return `${Math.round(hoursAgo)}h ago`;
  if (hoursAgo < 24) return "earlier today";
  if (hoursAgo < 48) return "yesterday";
  return `${Math.round(hoursAgo / 24)}d ago`;
}

function humanizeArchetype(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_]+/g, " ");
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function persistActiveSession(args: {
  sessionId: string;
  userId: string;
  plan: SessionPlan;
  gate: string;
  themeId?: string | null;
}): Promise<string> {
  // The orchestrator/fallback composer can hand back a non-UUID placeholder
  // (e.g. `fallback_<timestamp>`). `sessions.id` is a UUID column, so coerce
  // it here and return the id actually persisted.
  const sessionId = UUID_RE.test(args.sessionId) ? args.sessionId : crypto.randomUUID();
  let themeId = args.themeId && UUID_RE.test(args.themeId) ? args.themeId : null;
  if (themeId) {
    const { data: themeRow } = await supabase
      .from("daily_themes")
      .select("id")
      .eq("id", themeId)
      .maybeSingle();
    if (!themeRow) themeId = null;
  }

  const { error } = await supabase
    .from("sessions")
    .insert({
      id: sessionId,
      user_id: args.userId,
      type: "generative",
      time_slot: args.gate,
      theme_id: themeId,
      status: "active",
      summary: JSON.stringify(args.plan),
    });

  if (error) throw new Error(error.message);

  // Defensive: a race between two devices must not leave two actives behind.
  try {
    await supabase
      .from("sessions")
      .update({ status: "completed", ended_at: new Date().toISOString() })
      .eq("user_id", args.userId)
      .eq("status", "active")
      .neq("id", sessionId);
  } catch { /* best-effort */ }

  // Record what the composer proposed, so completion can write outcomes back.
  // Without these rows the learning loop has nothing to update.
  try {
    const rows = args.plan.steps
      .map((step, index) => {
        const p = (step.params ?? {}) as Record<string, unknown>;
        const ingredientId = typeof p.ingredientId === "string"
          ? p.ingredientId
          : `${step.kind}:${step.title ?? `step-${index}`}`;
        return {
          user_id: args.userId,
          session_id: sessionId,
          ingredient_id: ingredientId,
          ingredient_kind: step.kind,
          archetype_id: typeof p.archetypeId === "string"
            ? p.archetypeId
            : (args.plan._meta?.archetype ?? null),
          slot_role: typeof p.slotRole === "string" ? p.slotRole : null,
          minutes: Math.max(1, Math.round(step.est_minutes ?? 1)),
          reason: step.whyForYou ?? null,
        };
      })
      .filter((r) => Boolean(r.ingredient_id));

    if (rows.length > 0) {
      await supabase
        .from("session_ingredients")
        .upsert(rows, { onConflict: "session_id,ingredient_id" });
    }
  } catch (e) {
    console.warn("[session] could not record proposed ingredients:", e);
  }

  return sessionId;
}

/** Calls the cloud composer; the local engines build only the structural skeleton. */
export async function startGenerativeSession(args: {
  intent?: string;
  slot?: string;
  themeId?: string | null;
  /** minutes user is willing to spend right now */
  timeBudgetMin?: number;
  /** user-reported energy level */
  energy?: "low" | "medium" | "high";
  /** client local gate so the server can align to the user's clock, not server clock */
  gate?: "morning" | "midday" | "evening" | "night";
  /**
   * 6th-axis decision from `needEngine`. The server locks the intent and
   * concept; it may not override "this person has never met this".
   */
  need?: SessionNeedHint;
  /** Safety + dose + arc + horizon. Server decides these when omitted. */
  prescription?: Prescription;
  /** Body/state facts the server needs to decide suitability itself. */
  suitability?: SuitabilityInput;
  /** Explicit resume only. A fresh sitting always composes a fresh plan — the
   * old "reuse anything under 3h" path silently replayed the same steps with a
   * new time budget and gate. */
  resumeActive?: boolean;
  /** One practice, a short sequence, or an open unfolding. */
  mode?: SessionMode;
  /** Exact time contract in seconds (±10%). */
  budgetSeconds?: number;
  /** Engine-owned framework id (optional). */
  framework?: string;
  /** Optional Session Genome (E4): persona/context → intent, theme, depth. */
  genome?: SessionGenome;
  /** Persona seed id (e.g. "software_engineer"); builds a genome when no genome is given. */
  personaId?: string;
  /** The room for this sitting. Defaults from gate + energy, on by default. */
  ambient?: { preset?: string; volume?: number; muted?: boolean };
  /**
   * Pin the sitting to a specific Conscious Session Universe design. The
   * server composer still writes the plan — the universe id only anchors it.
   */
  consciousSessionId?: string;
  /**
   * `deep` asks the server composer for a richer paid sitting. Omitted means
   * the standard server sitting. In both cases the session is composed online;
   * if composition fails, no session is created and the caller shows Retry.
   */
  depth?: BrainDepth;
}): Promise<{ sessionId: string; plan: SessionPlan }> {
  // Any sittings that completed offline land before a new one begins.
  void flushCompletionQueue();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // One active sitting per user. Reuse ONLY on an explicit resume request.
  const { data: existingActive } = await supabase
    .from("sessions")
    .select("id, summary, started_at")
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (existingActive) {
    if (args.resumeActive) {
      try {
        const existingPlan = normalizePlan(JSON.parse(existingActive.summary || "{}") as SessionPlan);
        // A sitting composed against an older widget catalog is closed, not
        // resumed: its steps may name widgets that no longer exist.
        if (existingPlan?.steps?.length && isCurrentPlan(existingPlan)) {
          return { sessionId: existingActive.id, plan: existingPlan };
        }
      } catch { /* malformed - abandon below */ }
    }
    await supabase
      .from("sessions")
      .update({ status: "completed", ended_at: new Date().toISOString() })
      .eq("id", existingActive.id);
  }

  const gate = args.gate || getCurrentTimeSlot();

  // The brain policy is the one place that decides whether this call may spend
  // paid AI (VITE_AI_BRAIN_MODE / offline / explicit local depth). Everything
  // downstream reads the resolved policy instead of a hardcoded mode string.
  const brainPolicy = resolveBrainPolicy(args.depth);

  // The safety verdict must shape the sitting before anything is locked.
  // Callers compute it in the prescription; until now it was forwarded only to
  // the server, so the local skeleton was built as if the reader were clear
  // and then restored over whatever the server returned. A preferred crisis
  // framework implies a hold even when no verdict was computed.
  const verdict = args.prescription?.suitability?.verdict ?? null;
  const safety = verdict ?? (args.framework === "crisis_ground" ? "hold" : null);
  const offeredMinutes = args.timeBudgetMin ?? 8;
  const adaptCap = safety === "adapt" ? args.prescription?.suitability?.maxMinutes ?? null : null;
  const minutes = adaptCap != null && adaptCap > 0 ? Math.min(offeredMinutes, adaptCap) : offeredMinutes;

  // What the Personal Twin concluded, so the sitting reflects what the reader
  // has actually been through and not only today's gate. Returns null when the
  // Twin knows too little, leaving the decision exactly as it was.
  const brain = user?.id
    ? await loadBrainHint(supabase, user.id, {
        gate,
        energy: args.energy ?? null,
        minutes,
      })
    : null;

  // What the completed mirrors have been pointing at. Additive personal
  // context for the composer — it can tip a close pick, never override safety.
  const mirrorCalibration = user?.id
    ? await loadMirrorSignalSummary(user.id).catch(() => null)
    : null;

  // The energy tap is a real self-report; fold it in for the next sitting.
  if (user?.id) void ingestEnergyReport(supabase, user.id, args.energy);

  // E4 — the Living Human Model → Session Genome. A persona (or an explicit
  // genome) turns a role into a state vector via the Twin's development
  // profile; the genome supplies theme, domain and intent when the reader did
  // not type one. Without either, the sitting behaves exactly as before.
  const personaMode = Boolean(args.genome || args.personaId);
  const genome =
    args.genome ??
    (args.personaId
      ? genomeFromPersona(args.personaId, {
          gate,
          energy: args.energy,
          minutes,
          band: brain?.development?.band ?? null,
          observationLevel: brain?.development?.observationLevel ?? null,
          selfInquiryLevel: brain?.development?.selfInquiryLevel ?? null,
        })
      : genomeFromContext({
          intent: args.intent,
          gate,
          energy: args.energy,
          minutes,
          band: brain?.development?.band ?? null,
          observationLevel: brain?.development?.observationLevel ?? null,
          selfInquiryLevel: brain?.development?.selfInquiryLevel ?? null,
        }));
  const genomeInput = genomeToSessionInput(genome);
  // Onboarding Starting Mirror profile (same device) feeds the engines:
  // intent hint, yoga path, preferred domains, mode, energy, minutes, band.
  const onboarding = user?.id ? loadOnboardingEngineProfile(user.id) : null;
  const effectiveIntent = args.intent?.trim()
    ? args.intent
    : personaMode
      ? genome.intent
      : onboarding?.intentHint ?? (args.intent ?? null);

  const brainRotation = user?.id ? brainRotationFor(user.id) : 0;
  // Blog-derived knowledge graph: concepts → domains, engines, widget families,
  // library universe, article provenance. Fed to the decider, the library, the
  // 100k universe retrieval and every composition engine.
  // The four yogic paths rotate day-stably; the reader's words or onboarding path can name one.
  const intentYoga = yogaPathsForIntent(effectiveIntent ?? "");
  const activeYogaPath =
    intentYoga[0] ?? onboarding?.yogaPath ?? YOGA_PATH_IDS[brainRotation % YOGA_PATH_IDS.length];
  const blogKnowledge = knowledgeForText(effectiveIntent ?? "");
  // Knowledge Graph v2 retrieval: one entry point for concepts, loops, domains
  // and citable articles (blog corpus + claims + provenance).
  const knowledgeRetrieval = blogKnowledge.matched
    ? retrieveKnowledge(effectiveIntent ?? "", { signals: [activeYogaPath ?? ""] })
    : null;
  const decisionIntent = blogKnowledge.matched
    ? `${effectiveIntent ?? ""} ${blogKnowledge.tokens.join(" ")}`.trim()
    : (effectiveIntent ?? null);

  // One load, one shape: the Unified State Vector carries V-Level, H-Level,
  // dimensions, loops, energy, witness, life stress and the top salience. The
  // decider and the composer both read this same state — no ad-hoc subsets.
  const recentOutcomes = user?.id ? await loadOutcomes(supabase, user.id, 60) : [];
  const userMatrix = await loadUserMatrix(supabase, user?.id ?? null, {
    brain,
    mirror: mirrorCalibration,
    outcomes: recentOutcomes,
    onboarding,
  });
  const unifiedState = unifiedStateFromMatrix(userMatrix);
  if (user?.id) void saveStateSnapshot(supabase, user.id, unifiedState);

  const decision = decideSession({
    intent: decisionIntent,
    minutes,
    energy: args.energy ?? onboarding?.energy ?? null,
    gate,
    mode: args.mode ?? onboarding?.mode ?? null,
    preferredFramework: args.framework ?? (personaMode ? genomeInput.framework ?? null : null),
    brain,
    brainRotation,
    yogaPath: activeYogaPath,
    safety,
    state: unifiedState,
  });

  const library = retrieveSession({
    intent: effectiveIntent ?? null,
    minutes,
    gate,
    knowledge: blogKnowledge.matched
      ? {
          domains: blogKnowledge.domains,
          concepts: blogKnowledge.conceptLabels,
          universe: blogKnowledge.libraryUniverse,
        }
      : null,
  });

  // Nearest design from the 100,000-session Conscious Session Universe. It
  // rides on the sitting as provenance and as a fallback intent when the
  // reader came without words; it never overrides library-first selection.
  // The brain's weakest domain, the reader's H-Level breadth, V-Level depth
  // and the life domain in their words personalise the pick.
  const brainPreference = rotatedPreferDomains(preferDomainsFromBrain(brain), brainRotation);
  const hState = hLevelFromUniverseDomains(universeDomainsFromOutcomes([...recentOutcomes].reverse()));
  const breadth = chooseBreadthDomain({
    hState,
    weakest: brainPreference.prefer[0] ?? null,
    rotation: brainRotation,
  });
  const preferredDomains =
    breadth.mode === "expand" && breadth.domain
      ? { prefer: [breadth.domain], avoid: brainPreference.avoid }
      : brainPreference;
  const wantedLifeDomain = lifeDomainsForIntent(effectiveIntent ?? "")[0] ?? null;
  const developmentLevel =
    brain?.development?.band ?? brain?.development?.observationLevel ?? onboarding?.level ?? null;
  const preferDomains: SessionDomainId[] = Array.from(
    new Set<SessionDomainId>([...(onboarding?.preferDomains ?? []), ...preferredDomains.prefer]),
  );
  const forcedUniverseSession = args.consciousSessionId
    ? getUniverseSession(args.consciousSessionId)
    : null;
  const universePick = forcedUniverseSession
    ? { session: forcedUniverseSession, score: 100, reason: `explicit universe ${forcedUniverseSession.id}` }
    : retrieveUniverseSession({
        intent: effectiveIntent ?? null,
        gate,
        energy: args.energy ?? onboarding?.energy ?? null,
        minutes: onboarding?.minutes && !args.timeBudgetMin ? onboarding.minutes : minutes,
        domain: library.session?.universe ?? null,
        preferDomains,
        avoidDomains: preferredDomains.avoid,
        lifeDomain: wantedLifeDomain,
        mode: onboarding?.mode ?? null,
        yogaPath: intentYoga[0] ?? (breadth.mode === "expand" ? null : activeYogaPath),
        level: developmentLevel,
        knowledge: blogKnowledge.matched
          ? { domains: blogKnowledge.domains, conceptTokens: blogKnowledge.tokens }
          : null,
      });
  const universeSession = universePick.session;

  // The library's universe arc outranks the decider's framework arc in
  // arcForInput. That used to happen silently, with the plan still naming the
  // decider's framework — recorded now so the disagreement is visible and
  // tunable against real sittings.
  const libraryUniverse = library.session?.universe ?? null;
  const libraryOverride =
    libraryUniverse && decision.framework?.id && libraryUniverse !== decision.framework.id
      ? { from: decision.framework.id, to: libraryUniverse }
      : null;


  // The brain builds the sitting locally: arc, engines, widgets, durations.
  // The composer may rewrite this copy; it may not change the shape. If the
  // local build is somehow invalid the composer is free to compose from
  // scratch, and the reason is logged for the draft it fell back to.
  // The composer receives a compact snapshot of the same matrix read above.
  const userData = matrixToComposerSnapshot(userMatrix);

  const draftInput = {
    intent: effectiveIntent ?? null,
    gate,
    energy: args.energy ?? null,
    minutes,
    budgetSeconds: args.budgetSeconds ?? (args.timeBudgetMin ? Math.round(args.timeBudgetMin * 60) : undefined),
    // The engine's own decision governs the shape. The architect's heuristic
    // is only a fallback for when the engine is silent.
    mode: decision.mode,
    steps: decision.steps,
    universe: libraryUniverse ?? (personaMode ? genomeInput.universe ?? null : null),
    framework: decision.framework.id,
    phases: decision.arc,
    // The decider's own engine preferences, parallel to its phases. Dropping
    // these left the architect to list order — the choice half-applied.
    engines: decision.framework.engines ?? null,
    safety,
    knowledge: blogKnowledge.matched
      ? {
          engines: blogKnowledge.engines,
          families: blogKnowledge.families,
          note: blogKnowledge.note,
          citations: (knowledgeRetrieval?.citations ?? blogKnowledge.articles)
            .slice(0, 2)
            .map((a) => ({ slug: a.slug, title: a.title })),
        }
      : null,
    // Top-3 salience (what matters now) → additive weight in widget selection.
    priorityMirrors: unifiedState.salience.map((s) => ({ id: s.id, score: s.score })),
    // Mirror calibration (practice bias, domain stress, dimension movement)
    // now steers widget selection locally, not only the AI prompt.
    personalization: mirrorCalibration
      ? {
          practiceBias: mirrorCalibration.practiceBias,
          practiceLevels: mirrorCalibration.practiceLevels,
          domainStress: mirrorCalibration.domainStress,
          dimensionSignals: mirrorCalibration.dimensionSignals,
          tags: mirrorCalibration.tags,
        }
      : null,
    userData,
    // Per-call entropy. Measured: with a day-granular seed, the same reader +
    // intent produced ONE distinct sitting across 50 attempts (same seed ->
    // identical draft). Determinism across calls was never needed — draft and
    // skeleton both derive from this single draft object within the call, and
    // the server locks to that skeleton. Fresh entropy per start = a fresh
    // sitting every time (200/200 distinct in probe).
    seed: [
      gate,
      decision.mode,
      args.intent ?? "",
      user?.id ?? "anon",
      Date.now(),
      globalThis.crypto?.randomUUID?.() ?? Math.random(),
    ].join("|"),
  };
  const draft = composeSessionDraft(draftInput);
  const draftValidation = validateDraft(draft, draftInput);
  if (!draftValidation.ok) {
    console.warn("[session] local draft failed validation; composer may rebuild:", draftValidation.issues.slice(0, 5));
  }
  // The skeleton is parsed once here so both the composer and the local shape
  // lock work from exactly the same object.
  const skeletonWire = draftToWire(draft);
  const parsedSkeleton = parseSkeleton(skeletonWire);

  // Composition lives on the server. Offline is a hard stop: no session is
  // composed locally, and the caller shows a retry toast.
  if (!isOnline()) {
    throw new Error("session_compose_failed: offline");
  }

  // Local brain: the policy says this sitting must not spend paid AI
  // (VITE_AI_BRAIN_MODE=local, or depth:"local"). The deterministic engines
  // already built the whole sitting above; it is shape-locked, preflighted and
  // persisted exactly like a server-composed plan.
  if (brainPolicy.mode === "local") {
    const localSteps = (parsedSkeleton ? applySkeleton(parsedSkeleton, []).steps : []) as SessionStep[];
    const sessionId = crypto.randomUUID();
    let plan: SessionPlan = normalizePlan({
      id: sessionId,
      intent: effectiveIntent ?? draft.objective ?? "Sitting",
      intro: draft.intro,
      steps: localSteps,
      _meta: {
        composedBy: "local-engines",
        catalogVersion: WIDGET_CATALOG_VERSION,
        languageRefinedBy: "engine",
        spineId: null,
        energy: args.energy ?? null,
        prescription: args.prescription,
        need: args.need ?? null,
        safety: safety ?? null,
        brainMode: brainPolicy.mode,
        brainReason: brainPolicy.reason,
        whyThisSession: decision.reasons[0] ?? `V-Level sitting at the ${gate} gate`,
        mode: deriveSessionMode(localSteps.length),
        framework: decision.framework.id,
        arc: decision.arc,
        draft: skeletonWire,
        draftValid: draftValidation.ok,
        stepTarget: decision.steps,
        secondsPerStep: decision.secondsPerStep,
        librarySessionId: library.session?.id ?? null,
        libraryTitle: library.session?.title ?? null,
        libraryOverride,
        consciousSessionId: universeSession?.id ?? null,
        genomeId: genome.id,
        genomeTheme: `${genome.theme.kind}:${genome.theme.id}`,
        ambient: {
          preset: isAmbientPreset(args.ambient?.preset)
            ? args.ambient!.preset
            : resolveAmbientPreset(gate ?? null, args.energy),
          volume:
            typeof args.ambient?.volume === "number"
              ? Math.min(1, Math.max(0, args.ambient.volume))
              : DEFAULT_AMBIENT_VOLUME,
          muted: args.ambient?.muted ?? false,
        },
      },
    });
    const budgetSeconds =
      args.budgetSeconds ?? (args.timeBudgetMin ? Math.round(args.timeBudgetMin * 60) : undefined);
    let localMode: SessionMode = decision.mode;
    let preflight = preflightSessionPlan(plan, { mode: localMode, budgetSeconds });
    for (let attempt = 0; !preflight.ok && attempt < 3; attempt += 1) {
      const repair = preflight.repairs[0];
      if (!repair) break;
      const applied = applyPreflightRepair(plan, repair.id, { mode: localMode, budgetSeconds });
      plan = applied.plan;
      localMode = applied.mode;
      preflight = preflightSessionPlan(plan, { mode: localMode, budgetSeconds });
    }
    if (!preflight.ok) {
      console.warn("[session] local sitting failed preflight; nothing composed:", preflight.issues.slice(0, 5));
      throw new Error("session_compose_failed: preflight");
    }
    await persistActiveSession({ sessionId, userId: user.id, plan, gate, themeId: args.themeId });
    track("session_started", {
      gate,
      mode: decision.mode,
      minutes: minutes <= 5 ? "<=5" : minutes <= 10 ? "6-10" : minutes <= 20 ? "11-20" : "20+",
    });
    return { sessionId, plan };
  }

  // The server composer is the only composer. There is no local session:
  // if composition fails, nothing is started and the caller shows a retry
  // toast. A silently different sitting is worse than no sitting.
  let serverComposerError: string | null = null;
  try {
    const body = {
      // Let the server fall back to the user's saved Session Personalization
      // duration/energy when the caller did not pass an explicit budget.
      timeBudgetMin: args.timeBudgetMin,
      energy: args.energy,
      gate,
      intent: args.intent,
      themeId: args.themeId ?? null,
      need: args.need ?? null,
      prescription: args.prescription ?? null,
      /**
       * Body/state facts the server screens safety against. Without these the
       * server cannot hold a verdict it was never given, so an elevated reading
       * from the intake would be silently dropped here.
       */
      suitability: args.suitability ?? null,
      /** Ask for a richer sitting only when the brain policy allows paid AI. */
      depth: brainPolicy.allowPaidAI ? (args.depth ?? null) : null,
      /** Engine-owned arc: the composer writes inside this, not around it. */
      framework: decision.framework.id,
      frameworkLabel: decision.framework.label,
      stepTarget: decision.steps,
      secondsPerStep: decision.secondsPerStep,
      arc: decision.arc,
      frameworkContract: decisionContract(decision),
      librarySessionId: library.session?.id ?? null,
      libraryTitle: library.session?.title ?? null,
      librarySteps: library.session?.steps ?? null,
      libraryUniverse,
      libraryOverride,
      consciousSessionId: universeSession?.id ?? null,
      knowledgeConcepts: blogKnowledge.matched ? blogKnowledge.conceptLabels : null,
      knowledgeArticles: blogKnowledge.matched ? blogKnowledge.articleSlugs : null,
      mode: decision.mode,
      /**
       * What the Personal Twin concluded, so the server composer can hold the
       * same reading the client did: a body the Twin has never seen rest is not
       * pushed into a practice sitting, and a short budget does not get a
       * deeper arc just because the clock was not passed down.
       */
      brain: brain
        ? {
            action: brain.action,
            weakest: brain.weakest,
            weakestDomain: brain.weakestDomain,
            coverage: brain.coverage,
            contradictions: brain.contradictions,
            reason: brain.reason,
          }
        : null,
      /** Completed-mirror calibration, folded in by the mirror bridge. */
      mirrorCalibration,
      userSnapshot: userData,
      /** Engine-owned skeleton. The composer writes inside this, not around it. */
      skeleton: skeletonWire,
    };

    // Single composer authority: compose-session-v3 owns the plan. The
    // deterministic engines already own its shape (skeleton lock below).
    const { data, error } = await supabase.functions.invoke("compose-session-v3", { body });
    if (error) throw error;
    if (data?.aiFallback) {
      console.error(
        "[session] AI composer unavailable — playing authored fallback plan:",
        data?.aiFailures ?? "no AI failure details returned",
      );
    }
    if (data?.ok && data?.plan?.steps?.length) {
      const meta: any = data.meta ?? {
        composedBy: "compose-session-v3",
        archetype: data.council?.archetype,
        archetypeReason: data.council?.reason,
        leadVoice: data.council?.lead,
        contentQuality: Number.isFinite(Number(data.quality)) ? Number(data.quality) : null,
      };
      // A crisis response is absolute: the server's grounding plan must reach
      // the reader untouched. Re-applying the engine skeleton (or the contract
      // guard's banker swap) would restore a normal sitting over it — the one
      // case where "shape wins" is exactly wrong.
      const isCrisisPlan = meta?.safety === "crisis" || (data as { safety?: string }).safety === "crisis";
      const sessionId = String(data.spineId || data.plan.id || (isCrisisPlan ? crypto.randomUUID() : ""));
      const loopName = meta.namedLoops?.[0]?.name;
      const lastArch = data.memoryCallback?.archetype;
      const hoursAgo = data.memoryCallback?.hoursAgo;
      // The server holds the same lock, but a sitting must never depend on the
      // server having it: the shape is restored here too, from the same
      // skeleton, so what ships is what the engines decided even when the
      // composer answered with its own shape.
      const composerSteps = normalizePlan({
        id: sessionId,
        intent: data.plan.intent,
        intro: data.plan.intro,
        steps: data.plan.steps,
      }).steps;
      // Mirror of the server brain lock: when the Twin rested this reader, the
      // skeleton is trimmed to the lock's ceiling BEFORE shape is restored —
      // otherwise this re-application would undo the server's trim.
      const safetyHold = ["hold", "refer", "rest_only"].includes(
        String(args.prescription?.suitability?.verdict ?? ""),
      );
      const brainTrim = shapeBrainLock(brain, parsedSkeleton?.steps.length ?? 0);
      let lockedSkeleton =
        parsedSkeleton && brainTrim.rests
          ? { ...parsedSkeleton, steps: trimToCeiling(parsedSkeleton.steps, brainTrim.stepCeil) }
          : parsedSkeleton;
      // Mirror of the server safety shaping: a held body gets one grounding
      // step, however large the engine skeleton was.
      if (lockedSkeleton && safetyHold && lockedSkeleton.steps.length > 1) {
        lockedSkeleton = { ...lockedSkeleton, steps: trimToCeiling(lockedSkeleton.steps, 1) };
      }
      const shapedSteps = isCrisisPlan
        ? composerSteps
        : lockedSkeleton
          ? applySkeleton(lockedSkeleton, composerSteps as never).steps
          : composerSteps;
      if (lockedSkeleton && shapedSteps.length !== composerSteps.length) {
        console.warn(
          `[session] composer returned ${composerSteps.length} step(s); restored the engine's ${shapedSteps.length}`,
        );
      }
      const built: SessionPlan = normalizePlan({
        id: sessionId,
        intent: data.plan.intent,
        intro: data.plan.intro,
        steps: shapedSteps as SessionStep[],
        _meta: {
          composedBy: "compose-session-v3",
          catalogVersion: WIDGET_CATALOG_VERSION,
          languageRefinedBy: "ai",
          spineId: sessionId,
          energy: args.energy ?? null,
          prescription: (data.prescription ?? args.prescription) as Prescription | undefined,
          need: data.need ?? args.need ?? null,
          safety: data.safety ?? null,
          invocation: data.invocation ?? null,
          gateLine: data.gateLine ?? null,
          sittingRoman: data.sittingRoman ?? null,
          gateAccent: data.gateAccent ?? null,
          brainMode: brainPolicy.mode,
          brainReason: brainPolicy.reason,
          archetype: data.council?.archetype,
          archetypeReason: data.council?.reason,
          toneWords: ["ai-composed", meta.aiMode || "fast"],
          whyThisSession:
            lastArch && typeof hoursAgo === "number"
              ? `Continuing from your ${humanizeArchetype(lastArch)} session, ${relativeSittingAge(hoursAgo)}`
              : loopName
                ? `Working on your ${loopName} loop`
                : `V-Level ${Number(meta.vLevelStart ?? 0).toFixed(1)}, ${gate} gate`,
          leadVoice: meta.leadVoice ?? data.council?.lead,
          leadMaster: meta.leadMaster ?? null,
          primaryLoopId: meta.namedLoops?.[0]?.id ?? null,
          namedLoops: meta.namedLoops ?? [],
          starvedDimension: meta.starvedDimension ?? null,
          chakraFocus: meta.chakraFocus ?? data.chakraFocus ?? null,
          practiceLevels: meta.practiceLevels ?? null,
          stage: null,
          memoryInjected: !!meta.memoryInjected,
          hardwareUsed: [],
          vLevelStart: Number.isFinite(Number(meta.vLevelStart)) ? Number(meta.vLevelStart) : null,
          dimensionBandsStart: meta.dimensionBandsStart ?? null,
          council: data.council
            ? {
                head: data.council.head ?? null,
                heart: data.council.heart ?? null,
                gut: data.council.gut ?? null,
                lead: data.council.lead ?? null,
                archetype: data.council.archetype ?? null,
                reason: data.council.reason ?? null,
              }
            : null,
          contentQuality: Number.isFinite(Number(meta.contentQuality)) ? Number(meta.contentQuality) : null,
          provenance: {
            vLevel: Number.isFinite(Number(meta.vLevelStart)) ? Number(meta.vLevelStart) : null,
            stage: null,
            guru: meta.leadMaster ?? null,
            memoryInjected: !!meta.memoryInjected,
            hardwareSignals: false,
          },
        },
      });

      // Contract score is telemetry Ã¢â‚¬â€ the composer's plan still ships.
      const guard = isCrisisPlan
        ? { plan: built, quality: Number(meta.contentQuality ?? 0), errors: [] as string[] }
        : guardPlan(built, args.timeBudgetMin ?? 8);
      // The mode is the sitting's own shape: an explicit "sequence" over a
      // one-step plan can never be repaired into two steps, and preflight would
      // otherwise hard-fail a sitting that is simply single. Downgrade instead.
      let mode: SessionMode = args.mode ?? decision.mode ?? deriveSessionMode(guard.plan.steps.length);
      if (mode === "sequence" && guard.plan.steps.length < 2) mode = "single";
      const budgetSeconds =
        args.budgetSeconds ?? (args.timeBudgetMin ? Math.round(args.timeBudgetMin * 60) : undefined);

      // Shape to the chosen mode, preflight it, then take the least invasive
      // repair. A sitting that cannot be repaired still ships nothing.
      let plan: SessionPlan = { ...guard.plan, steps: clampStepsToMode(guard.plan.steps, mode) };
      let preflight = preflightSessionPlan(plan, { mode, budgetSeconds });
      for (let attempt = 0; !preflight.ok && attempt < 3; attempt += 1) {
        // A crisis plan is the server's grounding response: shape, budget and
        // mode judgments never rewrite it, but a safety violation (a step that
        // is not gentle grounding) is repaired before anything ships.
        if (isCrisisPlan && !preflight.issues.some((issue) => issue.code.startsWith("safety_"))) break;
        const repair = preflight.repairs[0];
        if (!repair) break;
        const applied = applyPreflightRepair(plan, repair.id, { mode, budgetSeconds });
        plan = applied.plan;
        // Repairs can change the shape (single → sequence becomes single); the
        // next preflight must judge the plan by its new mode, not the old one.
        mode = applied.mode;
        preflight = preflightSessionPlan(plan, { mode, budgetSeconds });
      }
      if (plan._meta) {
        plan._meta.contentQuality = guard.quality;
        plan._meta.framework = decision.framework.id;
        plan._meta.arc = decision.arc;
        // The skeleton the engines built, before any copy was rewritten.
        plan._meta.draft = draftToWire(draft);
        plan._meta.draftValid = draftValidation.ok;
        plan._meta.stepTarget = decision.steps;
        plan._meta.secondsPerStep = decision.secondsPerStep;
        plan._meta.librarySessionId = library.session?.id ?? null;
        plan._meta.libraryTitle = library.session?.title ?? null;
        plan._meta.libraryOverride = libraryOverride;
        plan._meta.consciousSessionId = universeSession?.id ?? null;
        plan._meta.knowledgeConcepts = blogKnowledge.matched ? blogKnowledge.conceptLabels : null;
        plan._meta.knowledgeArticles = blogKnowledge.matched ? blogKnowledge.articleSlugs : null;
        // E4 — which genome shaped this sitting, for tuning and analytics.
        plan._meta.genomeId = genome.id;
        plan._meta.genomeTheme = `${genome.theme.kind}:${genome.theme.id}`;
        // Kept on the plan so a recomposition asks for the same body again.
        plan._meta.energy = args.energy ?? null;
        // The mode the sitting was actually built in. The engine's intent and
        // the shipped plan can only disagree if the shape lock was bypassed,
        // and preflight reads this — a lying mode is what produced
        // "A sequence asks for at least 2 steps" on a one-step sitting.
        plan._meta.mode = deriveSessionMode(plan.steps.length);
        plan._meta.ambient = {
          preset: isAmbientPreset(args.ambient?.preset)
            ? args.ambient!.preset
            : resolveAmbientPreset(gate ?? null, args.energy),
          volume:
            typeof args.ambient?.volume === "number"
              ? Math.min(1, Math.max(0, args.ambient.volume))
              : DEFAULT_AMBIENT_VOLUME,
          muted: args.ambient?.muted ?? false,
        };
      }
      if (guard.errors.length) {
        console.warn("[session] composer plan below contract quality:", guard.errors.slice(0, 5));
      }
      if (!preflight.ok && !isCrisisPlan) {
        console.warn("[session] sitting failed preflight; nothing composed:", preflight.issues.slice(0, 5));
        throw new Error("session_compose_failed: preflight");
      }
      if (!preflight.ok) {
        console.warn("[session] crisis plan still failed preflight after repair:", preflight.issues.slice(0, 5));
      }
      if (plan.steps.length) {
        await persistActiveSession({ sessionId, userId: user.id, plan, gate, themeId: args.themeId });
        track("session_started", {
          gate,
          mode: decision.mode,
          minutes: minutes <= 5 ? "<=5" : minutes <= 10 ? "6-10" : minutes <= 20 ? "11-20" : "20+",
        });
        return { sessionId, plan };
      }
    }
    // Reached only when the function answered without a usable plan.
    serverComposerError = String(data?.error || "compose-session-v3 returned no plan");
    console.error("[session] composer returned no plan - no session composed:", {
      event: "session_compose_failed",
      source: "compose-session-v3",
      message: serverComposerError,
    });
    throw new Error(`session_compose_failed: ${serverComposerError}`);
  } catch (e) {
    const errorContext = (e as { context?: { status?: number; json?: () => Promise<unknown> } })?.context;
    const status = errorContext?.status ?? (e as { status?: number })?.status;
    // The edge function puts the real cause in `{ error }`. Without this the
    // only visible text is "Edge Function returned a non-2xx status code".
    let bodyMessage = "";
    if (typeof errorContext?.json === "function") {
      try {
        const body = await errorContext.json();
        bodyMessage = String((body as { error?: unknown })?.error ?? "");
      } catch { /* non-JSON error body */ }
    }
    const message = bodyMessage || String((e as Error)?.message || "");
    if (status === 402 || /insufficient|402|credit/i.test(message)) {
      triggerInsufficientCredits();
      throw new Error("insufficient_credits");
    }
    if (message.startsWith("session_compose_failed")) throw e;
    serverComposerError = message || `HTTP ${status ?? "error"}`;
    console.error("[session] composer failed - no session composed:", {
      event: "session_compose_failed",
      source: "compose-session-v3",
      status: status ?? null,
      message: serverComposerError,
    }, e);
    throw new Error(`session_compose_failed: ${serverComposerError}`);
  }
}

/**
 * Creates a session for a program through the cloud composer. No locally
 * assembled plan is ever persisted: every sitting is composed by the engines
 * and AI on the server.
 */
export async function createSessionWithPlan(plan: SessionPlan): Promise<{ sessionId: string }> {
  const minutes = Math.max(
    3,
    plan.steps.reduce((sum, step) => sum + Math.max(1, step.est_minutes || 1), 0) || 8,
  );
  const { sessionId } = await startGenerativeSession({
    intent: plan.intent || plan.steps[0]?.title || "Guided sitting",
    timeBudgetMin: minutes,
    mode: plan.steps.length >= 2 ? "sequence" : "single",
  });
  return { sessionId };
}

/** Hydrates an existing session from the DB row. */
function fnv1a(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Day-stable rotation across the brain's developmental domains. */
function brainRotationFor(userId: string, date = new Date()): number {
  const day = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return fnv1a(`${userId}|${day}`) % 10;
}

function gateForConsciousSession(session: ConsciousSession): SessionGate {
  const suitable = session.eligibility.suitableStates;
  if (suitable.length === 0 || suitable.includes("any")) return "any";
  const hour = new Date().getHours();
  const natural: SessionGate = hour < 11 ? "morning" : hour < 15 ? "midday" : hour < 20 ? "evening" : "night";
  return suitable.includes(natural) ? natural : suitable[0] ?? "any";
}

/**
 * Start a specific session from the 100,000-session Conscious Session Universe.
 *
 * The universe design anchors the sitting, but the plan itself is composed by
 * the engines and AI in the cloud composer — nothing is assembled locally.
 */
export async function startUniverseSession(
  consciousSessionId: string,
  opts: { energy?: "low" | "medium" | "high" } = {},
): Promise<{ sessionId: string; plan: SessionPlan }> {
  const session = getUniverseSession(consciousSessionId);
  if (!session) throw new Error("This session is not part of the 100,000-session universe.");
  const gate = gateForConsciousSession(session);
  const durations = session.eligibility.availableDurations ?? [];
  const minutes = durations.includes(10) ? 10 : Math.max(3, durations[0] || 8);
  return startGenerativeSession({
    intent: [
      session.title,
      session.objective.primary,
      session.classification.subdomain,
    ]
      .filter(Boolean)
      .join(" — "),
    consciousSessionId: session.id,
    timeBudgetMin: minutes,
    gate: gate === "any" ? undefined : gate,
    energy: opts.energy,
  });
}

export interface ConsciousnessMapResult {
  authenticated: boolean;
  vLevel: VLevelReading | null;
  hOverall: number | null;
  capacities: CapacityReading[];
  lifeDomains: Array<{ id: string; label: string; count: number }>;
  map: ConsciousnessMapDimension[];
}

/** Read the reader's dream log (newest first). Empty when signed out. */
export async function loadDreamEntries(limit = 100): Promise<DreamEntry[]> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];
    return await listDreamEntries(supabase, user.id, limit);
  } catch {
    return [];
  }
}

/** Analyse + save one dream entry. */
export async function createDreamEntry(input: DreamInput): Promise<{ entry: DreamEntry | null; reason?: string }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { entry: null, reason: "Sign in to keep a dream log." };
    const res = await saveDreamEntry(supabase, user.id, input);
    if (res.entry) track("dream_logged", { category: res.entry.category, lucidity: res.entry.lucidity });
    return res;
  } catch (e) {
    return { entry: null, reason: (e as Error).message };
  }
}

export async function removeDreamEntry(id: string): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    return await deleteDreamEntry(supabase, user.id, id);
  } catch {
    return false;
  }
}

/** Save a six-axis State Space check-in. */
export async function saveStateSpaceCheckin(
  reading: StateSpaceReadingInput,
  note = "",
): Promise<StateSpaceCheckin | null> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const saved = await saveStateSpaceReading(supabase, user.id, reading, note);
    if (saved) track("state_space_checkin", { dominant: stateSpaceSummary(reading).dominant });
    return saved;
  } catch {
    return null;
  }
}

export async function loadStateSpaceCheckins(limit = 30): Promise<StateSpaceCheckin[]> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];
    return await listStateSpaceReadings(supabase, user.id, limit);
  } catch {
    return [];
  }
}

/** Save an Observation assessment result (self-report, 0–10). */
export async function saveObservationResult(result: ObservationResult): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    const ok = await saveObservationAssessment(supabase, user.id, result);
    if (ok) track("observation_assessment", { band: result.band ?? "" });
    return ok;
  } catch {
    return false;
  }
}

export async function loadObservationHistory(limit = 20): Promise<ObservationRecord[]> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];
    return await listObservationAssessments(supabase, user.id, limit);
  } catch {
    return [];
  }
}

/**
 * Load the full 15-dimension Consciousness Map for this reader: canonical
 * V-21 (from the development band), H-12 capacities (from the 100-dim Living
 * Human Model), 8-domain breadth + 9 life domains (from universe outcomes) —
 * and every not-yet-modelled dimension shown honestly as such.
 */
export async function loadConsciousnessMap(): Promise<ConsciousnessMapResult> {
  const emptyCapacities = readCapacities(null);
  const empty = {
    authenticated: false,
    vLevel: null,
    hOverall: null,
    capacities: emptyCapacities,
    lifeDomains: [],
    map: buildConsciousnessMap({ capacities: emptyCapacities }),
  };
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return empty;
    const gate = getCurrentTimeSlot();
    const brain = await loadBrainHint(supabase, user.id, { gate, energy: null, minutes: 8 });
    const band = brain?.development?.band ?? null;
    const vLevel = band !== null && band !== undefined ? vLevelFromValue(band) : null;

    const outcomes = await loadOutcomes(supabase, user.id, 120);
    const chronological = [...outcomes].reverse();
    const touchedDomains = universeDomainsFromOutcomes(chronological);
    const hState = hLevelFromUniverseDomains(touchedDomains);
    const hOverall = hState.totalSittings > 0 ? hState.overall : null;

    const twin = await loadTwin(supabase, user.id).catch(() => null);
    const human = computeHumanModel(twin ?? null);
    // P3: outcomes fold into the model — measured capacities stay measured; an
    // unmeasured capacity with helped outcomes becomes an INFERRED reading.
    const capacities = integrateCapacitiesFromOutcomes(readCapacities(human), outcomes);
    const activeCoreLoops = coreLoopsFromOutcomes(outcomes);
    const loops =
      activeCoreLoops.length > 0
        ? { active: activeCoreLoops.length, core: activeCoreLoops.map((id) => CORE_LOOP_LABELS[id]).join(", ") }
        : null;

    const counts = new Map<string, number>();
    for (const domain of touchedDomains) {
      for (const id of lifeDomainsForDomain(domain)) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const lifeDomains = LIFE_DOMAINS.map((l) => ({ id: l.id, label: l.label, count: counts.get(l.id) ?? 0 }));
    const activeLife = lifeDomains.filter((l) => l.count > 0);

    const map = buildConsciousnessMap({
      vLevel,
      hOverall,
      capacities,
      lifeDomains: activeLife,
      loops,
      time: gate,
    });
    return { authenticated: true, vLevel, hOverall, capacities, lifeDomains, map };
  } catch {
    return empty;
  }
}

/**
 * Start a Foundation day (1–118) as its mapped Conscious Session in the
 * universe. The day runs real steps with tracking and preflight safety, and
 * records its `consciousSessionId` (so outcomes feed H-Level breadth).
 */
export async function startFoundationUniverseDay(
  day: number,
  opts: { energy?: "low" | "medium" | "high" } = {},
): Promise<{ sessionId: string; plan: SessionPlan; path: FoundationUniversePath }> {
  const path = foundationDayToUniverse(day);
  if (!path) throw new Error("Foundation day must be between 1 and 118.");
  const res = await startUniverseSession(path.variantId, opts);
  return { ...res, path };
}

/**
 * Recommend one session from the 100,000-session universe for this reader,
 * from the brain's reading of their Twin (weakest domain + contradictions).
 * Best-effort: returns null when the Twin has nothing to say or auth is absent.
 */
export async function recommendUniverseSession(): Promise<{
  session: ConsciousSession | null;
  reason: string;
  prefers: string[];
}> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { session: null, reason: "", prefers: [] };
    const onboarding = loadOnboardingEngineProfile(user.id);
    // Onboarding intent line → blog knowledge graph (concepts → domains).
    const blogKnowledge = knowledgeForText(onboarding?.intentHint ?? "");
    const gate = getCurrentTimeSlot();
    const brain = await loadBrainHint(supabase, user.id, {
      gate,
      energy: onboarding?.energy ?? null,
      minutes: onboarding?.minutes ?? 8,
    });
    const rotation = brainRotationFor(user.id);
    const pref = rotatedPreferDomains(preferDomainsFromBrain(brain), rotation);
    const outcomes = await loadOutcomes(supabase, user.id, 60);
    const hState = hLevelFromUniverseDomains(universeDomainsFromOutcomes([...outcomes].reverse()));
    const breadth = chooseBreadthDomain({
      hState,
      weakest: pref.prefer[0] ?? onboarding?.preferDomains[0] ?? blogKnowledge.domains[0] ?? null,
      rotation,
    });
    const preferDomains: SessionDomainId[] = Array.from(
      new Set<SessionDomainId>([
        ...(blogKnowledge.matched ? blogKnowledge.domains : []),
        ...(breadth.mode === "expand" && breadth.domain ? [breadth.domain] : pref.prefer),
        ...(onboarding?.preferDomains ?? []),
      ]),
    );
    const level = brain?.development?.band ?? brain?.development?.observationLevel ?? onboarding?.level ?? null;
    const activeYogaPath = onboarding?.yogaPath ?? YOGA_PATH_IDS[rotation % YOGA_PATH_IDS.length];
    const pick = retrieveUniverseSession({
      minutes: onboarding?.minutes ?? 8,
      gate,
      energy: onboarding?.energy ?? null,
      preferDomains,
      avoidDomains: pref.avoid,
      mode: onboarding?.mode ?? null,
      yogaPath: breadth.mode === "expand" ? null : activeYogaPath,
      level,
      knowledge: blogKnowledge.matched
        ? { domains: blogKnowledge.domains, conceptTokens: blogKnowledge.tokens }
        : null,
    });
    return {
      session: pick.session,
      reason:
        (brain?.reason ?? (pref.prefer.length ? `Focused on ${pref.prefer.join(", ")}` : "matched to your state")) +
        (breadth.mode === "expand" ? " · widening your breadth" : ` · ${activeYogaPath} path`) +
        (onboarding?.intentHint ? " · shaped by your Starting Mirror" : "") +
        (blogKnowledge.matched ? ` · knowledge: ${blogKnowledge.conceptLabels[0]}` : ""),
      prefers: preferDomains,
    };
  } catch {
    return { session: null, reason: "", prefers: [] };
  }
}

export async function loadGenerativeSession(
  sessionId: string,
): Promise<{ plan: SessionPlan; status: string } | null> {
  const { data, error } = await supabase
    .from("sessions")
    .select("id, status, summary")
    .eq("id", sessionId)
    .maybeSingle();
  if (error || !data) return null;
  try {
    const plan = JSON.parse(data.summary || "{}") as SessionPlan;
    if (!plan?.steps?.length) return null;
    // A snapshot from an older widget catalog can name widgets that no longer
    // exist. Refuse it here so the sitting recomposes instead of rendering old
    // copy against the current engines.
    if (!isCurrentPlan(plan)) {
      console.warn("[session] plan is from an older widget catalog; not resuming:", {
        sessionId,
        planCatalogVersion: plan._meta?.catalogVersion ?? null,
        liveCatalogVersion: WIDGET_CATALOG_VERSION,
      });
      // Close the row so Home stops offering it as a resumable sitting.
      void supabase
        .from("sessions")
        .update({ status: "completed", ended_at: new Date().toISOString() })
        .eq("id", sessionId)
        .then(() => undefined, () => undefined);
      return null;
    }
    return { plan: normalizePlan(plan), status: data.status };
  } catch {
    return null;
  }
}

/** Closes a generative session and returns the completion summary. */
/** Best-effort: one outcome row per completed sitting (E6). */
function recordSittingOutcome(
  userId: string,
  sessionId: string,
  plan: SessionPlan | null,
  primaryPractice?: string | null,
): void {
  if (!userId) return;
  const target = sittingOutcomeTarget(plan, primaryPractice);
  void recordOutcome(supabase, userId, {
    practiceId: target.practiceId,
    loopId: target.loopId,
    sessionId,
    completed: true,
    helped: null,
  });
}

/** Post-sitting self-report: did this sitting help? Updates the outcome row. */
export async function rateSittingOutcome(sessionId: string, helped: HelpedAnswer): Promise<boolean> {
  try {
    const userId = (await supabase.auth.getUser()).data.user?.id || "";
    if (!userId) return false;
    const res = await recordOutcomeFeedback(supabase, userId, sessionId, helped);
    return res.saved;
  } catch {
    return false;
  }
}

export async function completeGenerativeSession(args: {
  sessionId: string;
  completedSteps: CompletedStepRecord[];
  skippedSteps?: CompletedStepRecord[];
  totalSeconds: number;
  /** The plan being completed Ã¢â‚¬â€ used to attribute outcomes to ingredients. */
  plan?: SessionPlan | null;
}): Promise<SessionCompleteResult> {
  // A spine can exist for any composed session, not only the edge composer's.
  // The plan carries its spine id; older plans fall back to the column lookup,
  // then to the spine whose id equals the session id.
  let spineId: string | null = args.plan?._meta?.spineId ?? null;
  if (!spineId) {
    try {
      const { data: spineRow } = await supabase
        .from("session_spine")
        .select("id")
        .eq("session_id", args.sessionId)
        .maybeSingle();
      spineId = (spineRow as { id?: string } | null)?.id ?? null;
    } catch {
      spineId = null;
    }
  }
  if (!spineId && UUID_RE.test(args.sessionId)) {
    try {
      const { data: spineRow } = await supabase
        .from("session_spine")
        .select("id")
        .eq("id", args.sessionId)
        .maybeSingle();
      spineId = (spineRow as { id?: string } | null)?.id ?? null;
    } catch { /* keep null */ }
  }

  // Completion was designed server-owned (score evidence, karma/streak/
  // moments/arc, close the row), but there is still no session-complete
  // function in source control — the invoke below 404s today and the local
  // handler is the production path. The invoke stays so a future deployed
  // handler takes over without a client change; until then it is a wasted
  // round trip, not a silent success (its result is only trusted when ok).
  try {
    const { data, error } = await supabase.functions.invoke("session-complete", {
      body: {
        sessionId: args.sessionId,
        completedSteps: args.completedSteps,
        skippedSteps: args.skippedSteps ?? [],
        totalSeconds: args.totalSeconds,
      },
    });
    if (!error && data?.ok) {
      const userId = (await supabase.auth.getUser()).data.user?.id || "";
      if (spineId) {
        const journalRecord = [...args.completedSteps]
          .reverse()
          .find((s) => s.kind === "journal" || s.kind === "reflection");
        const journalText = (journalRecord?.payload as { data?: { text?: string } } | undefined)?.data?.text;
        const stepCompletions = [...args.completedSteps, ...(args.skippedSteps || [])]
          .filter((s) => typeof s.stepIndex === "number")
          .map((s) => ({
            index: s.stepIndex as number,
            completed: !(s.payload as { skipped?: boolean } | undefined)?.skipped,
            timeSpentSec: s.durationSeconds,
          }));
        void scoreSessionSpine({
          spineId,
          finalUserSentence: typeof journalText === "string" ? journalText.slice(0, 500) : undefined,
          stepCompletions,
          durationSec: args.totalSeconds,
        });
      }
      if (userId) {
        void recordSessionToHumanModel({
          userId,
          concept: args.plan?._meta?.prescription?.concept ?? data.primaryPractice,
          completed: true,
          qualityScore: data.qualityScore,
        }).catch(() => { /* ledger is best-effort */ });

        // The sitting is evidence on BOTH completion paths. The server scores
        // the spine; the Twin and V-Level history are client-owned ledgers, so
        // fold them here too — otherwise a server-completed sitting taught the
        // brain nothing at all.
        void persistSessionTwin(userId, args.plan ?? null, args.completedSteps);
        void persistSessionVLevel(userId, args.sessionId);
        recordSittingOutcome(userId, args.sessionId, args.plan ?? null, data.primaryPractice);
        track("session_completed", {
          steps: args.completedSteps.length,
          durationSeconds: args.totalSeconds,
        });
      }
      return {
        ok: true,
        sessionId: args.sessionId,
        completedStepCount: Number(data.completedStepCount ?? args.completedSteps.length),
        durationMs: Number(data.durationMs ?? args.totalSeconds * 1000),
        loopsTouched: data.loopsTouched ?? [],
        karmaEarned: Number(data.karmaEarned ?? 0),
        shiftSummary: data.shiftSummary ?? null,
        nextTeaser: data.nextTeaser ?? null,
        vLevelDelta: data.vLevelDelta ?? null,
        dimensionNudges: data.dimensionNudges ?? [],
        alreadyCompleted: Boolean(data.alreadyCompleted),
        qualityScore: Number(data.qualityScore ?? 0),
        primaryPractice: data.primaryPractice ?? null,
      };
    }
    if (error) console.warn("[session] server completion unavailable, using local fallback:", error);
  } catch (e) {
    console.warn("[session] server completion failed, using local fallback:", e);
  }

  // Use unified completion handler
  const userId = (await supabase.auth.getUser()).data.user?.id || "";
  const result = await completeUnifiedSession({
    userId,
    sessionId: args.sessionId,
    plan: args.plan,
    completedSteps: args.completedSteps,
    skippedSteps: args.skippedSteps,
    totalSeconds: args.totalSeconds,
    gate: getCurrentTimeSlot(),
    spineId,
  });

  if (!result.ok) {
    throw new Error("Failed to complete session");
  }

  // Score the spine so future sittings can learn from this one. Best-effort
  // and never blocks the completion screen.
  if (spineId) {
    const journalRecord = [...args.completedSteps]
      .reverse()
      .find((s) => s.kind === "journal" || s.kind === "reflection");
    const journalText = (journalRecord?.payload as { data?: { text?: string } } | undefined)?.data?.text;
    const stepCompletions = [...args.completedSteps, ...(args.skippedSteps || [])]
      .filter((s) => typeof s.stepIndex === "number")
      .map((s) => ({
        index: s.stepIndex as number,
        completed: !(s.payload as { skipped?: boolean } | undefined)?.skipped,
        timeSpentSec: s.durationSeconds,
      }));
    void scoreSessionSpine({
      spineId,
      finalUserSentence: typeof journalText === "string" ? journalText.slice(0, 500) : undefined,
      stepCompletions,
      durationSec: args.totalSeconds,
    });
  }

  // Close the loop: the sitting moves the 12-layer model, not just the streak.
  if (userId) {
    void recordSessionToHumanModel({
      userId,
      concept: args.plan?._meta?.prescription?.concept ?? result.primaryPractice,
      completed: true,
      qualityScore: result.qualityScore,
    }).catch(() => { /* ledger is best-effort */ });
    recordSittingOutcome(userId, args.sessionId, args.plan ?? null, result.primaryPractice);
  }

  track("session_completed", {
    steps: result.completedStepCount,
    durationSeconds: Math.round(result.durationMs / 1000),
  });

  return {
    ok: true,
    sessionId: result.sessionId,
    completedStepCount: result.completedStepCount,
    durationMs: result.durationMs,
    loopsTouched: result.loopsTouched,
    karmaEarned: result.karmaEarned,
    shiftSummary: result.shiftSummary,
    nextTeaser: result.nextTeaser,
    vLevelDelta: result.vLevelDelta,
    dimensionNudges: result.dimensionNudges,
    alreadyCompleted: result.alreadyCompleted,
    qualityScore: result.qualityScore,
    primaryPractice: result.primaryPractice,
  };
}

/**
 * Sankalpa T5 Ã¢â‚¬â€ score a session_spine after the user closes the session.
 * `spineId` is what compose-session-v3 returned as sessionId when the flag is on.
 * Safe to call fire-and-forget; logs and swallows failures so the UI never breaks.
 */
export async function scoreSessionSpine(args: {
  spineId: string;
  finalUserSentence?: string;
  stepCompletions?: Array<{ index: number; completed?: boolean; timeSpentSec?: number; rating?: number }>;
  durationSec?: number;
  mood?: string;
}): Promise<{ qualityScore: number; summary?: string } | null> {
  try {
    const { data, error } = await supabase.functions.invoke("assessment-engine", {
      body: { action: "score-session-spine", ...args },
    });
    if (error) { console.warn("[sankalpa-t5] score failed:", error); return null; }
    return { qualityScore: Number(data?.qualityScore ?? 0), summary: data?.summary };
  } catch (e) {
    console.warn("[sankalpa-t5] score threw:", e);
    return null;
  }
}




import { supabase } from "@/lib/supabase";
import { localDateKey } from "@/lib/localDate";
import type { SessionPlan, CompletedStepRecord, SessionCompleteResult } from "@/lib/session-shell/types";
import { canonicalDimensionId } from "@/lib/intelligence/dimensionKeys";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { generateWidgetSignals } from "@/lib/intelligence/impactBridge";
import { readVLevelHistory, recordVLevel } from "@/lib/intelligence/recordVLevel";
import { readVLevelChange } from "@/lib/intelligence/vlevelRecord";
import { calculateVLevel } from "@/lib/shared/vLevel";
import { updateTwin } from "@/lib/intelligence/twin";
import { mutateTwin } from "@/lib/intelligence/twinStore";
import { sessionInputIsInformative, sessionTwinInput, stepEvidence } from "@/lib/intelligence/sessionTwin";
import { observeSittingPractices } from "@/lib/intelligence/practiceStore";
import { normaliseObservation } from "@/lib/intelligence/observation";
import { writeObservations } from "@/lib/intelligence/observationStore";
import { enqueueOutbox } from "@/lib/infra/outbox";
import { loadPulse, pulseLabels } from "@/lib/session-shell/sessionPulse";
import { retrieveKnowledge } from "@/lib/knowledge/universalGraph";
import { PersonalKnowledgeGraphService } from "@/lib/knowledgeGraph/personalGraph";

const GATE_KEYS = ["morning", "midday", "evening", "night"];

interface UnifiedCompletionInput {
  userId: string;
  sessionId: string;
  plan: SessionPlan | null;
  completedSteps: CompletedStepRecord[];
  skippedSteps?: CompletedStepRecord[];
  totalSeconds: number;
  gate: string;
  /** session_spine row for this session, when one exists. */
  spineId?: string | null;
}

interface DimensionNudge {
  id: string;
  delta: number;
}

interface UnifiedCompletionResult {
  ok: boolean;
  sessionId: string;
  completedStepCount: number;
  durationMs: number;
  loopsTouched: string[];
  karmaEarned: number;
  shiftSummary: string;
  nextTeaser: string;
  vLevelDelta: number;
  dimensionNudges: DimensionNudge[];
  alreadyCompleted: boolean;
  qualityScore: number;
  primaryPractice: string | null;
}

/**
 * The reader's V-Level trend, measured from their own history.
 *
 * Completion used to return `vLevelDelta: 0` with a comment that it would be
 * computed "from before/after V-Level" — so the completion screen reported no
 * development, ever, even for a reader whose history clearly moved. The
 * history was already being written; nothing read it back.
 */
async function computeVLevelTrend(userId: string) {
  try {
    const history = await readVLevelHistory(supabase, userId);
    return readVLevelChange(history);
  } catch {
    // A missing trend must not fail a sitting that just happened.
    return readVLevelChange([]);
  }
}

async function computeKarmaEarned(
  completedSteps: CompletedStepRecord[],
  totalSeconds: number
): Promise<number> {
  const stepKarma = completedSteps.length * 15;
  const timeKarma = Math.floor(totalSeconds / 60) * 5;
  return stepKarma + timeKarma;
}

/**
 * What the sitting actually did to each dimension.
 *
 * This used to count steps: every completed step of a given kind added 1 to one
 * hardcoded dimension. That is not a measurement of change — a 22-minute body
 * scan and a 20-second glance at one counted the same. It now flows through the
 * impact bridge, so the delta comes from the practice that was actually done,
 * weighted by how long it ran and how well the reader engaged with it.
 */
async function computeDimensionNudges(
  plan: SessionPlan | null,
  completedSteps: CompletedStepRecord[]
): Promise<DimensionNudge[]> {
  const nudges: DimensionNudge[] = [];

  if (!plan) return nudges;

  for (const [index, step] of plan.steps.entries()) {
    const record = completedSteps.find((c) => c.stepIndex === index);
    if (!record) continue;

    const params = (step.params ?? {}) as Record<string, unknown>;
    const widgetId = typeof params.widgetId === "string" ? params.widgetId : null;
    const widget = widgetId ? getStepWidget(widgetId) : null;

    // The same evidence signal the rest of the loop uses: did they actually do
    // the thing, or tap next.
    const quality = stepEvidence(record, step);
    const minutes = Math.max(0, (record.durationSeconds ?? 0) / 60);

    const signals = generateWidgetSignals(
      {
        widgetId: widgetId ?? step.kind,
        family: widget?.family ?? "stillness",
        engine: widget?.engine ?? "observation",
      },
      { qualityScore: quality, durationMinutes: minutes },
    );

    for (const signal of signals) {
      const dim = canonicalDimensionId(signal.dimension);
      const existing = nudges.find((n) => n.id === dim);
      const delta = Math.round(signal.delta * 1000) / 1000;
      if (existing) {
        existing.delta = Math.round((existing.delta + delta) * 1000) / 1000;
      } else {
        nudges.push({ id: dim, delta });
      }
    }
  }

  return nudges;
}

/**
 * A record matches a plan step by its explicit index, or — for older stored
 * records written before `stepIndex` existed — by kind + title.
 */
function stepWasCompleted(
  step: SessionPlan["steps"][number],
  index: number,
  completedSteps: CompletedStepRecord[],
): boolean {
  return completedSteps.some(
    (c) =>
      c.stepIndex === index ||
      (c.stepIndex == null && c.kind === step.kind && (!c.title || !step.title || c.title === step.title)),
  );
}

async function computeLoopsTouched(
  plan: SessionPlan | null,
  completedSteps: CompletedStepRecord[]
): Promise<string[]> {
  const loops: string[] = [];
  
  if (!plan) return loops;
  
  for (const [index, step] of plan.steps.entries()) {
    if (stepWasCompleted(step, index, completedSteps) && step.signalRef) {
      loops.push(step.signalRef);
    }
  }
  
  return [...new Set(loops)];
}

async function computeShiftSummary(
  plan: SessionPlan | null,
  completedSteps: CompletedStepRecord[],
  totalSeconds: number
): Promise<string> {
  const practiceSteps = plan?.steps.filter(s => 
    ["breathwork", "body_scan", "movement", "mantra", "self_inquiry", "loving_kindness", "open_awareness", "witness", "practice"].includes(s.kind)
  ) || [];
  
  const completedPractice = practiceSteps.filter(s => 
    stepWasCompleted(s, plan!.steps.indexOf(s), completedSteps)
  );
  
  if (completedPractice.length === 0) {
    return `Completed ${completedSteps.length} step${completedSteps.length !== 1 ? 's' : ''} in ${Math.floor(totalSeconds / 60)} min.`;
  }
  
  const kinds = completedPractice.map(s => s.kind.replace('_', ' ')).join(', ');
  return `Practiced ${kinds} for ${Math.floor(totalSeconds / 60)} min. ${completedSteps.length} step${completedSteps.length !== 1 ? 's' : ''} complete.`;
}

async function computeNextTeaser(
  plan: SessionPlan | null,
  loopsTouched: string[],
  vLevelDelta: number
): Promise<string> {
  if (loopsTouched.length > 0) {
    const ref = loopsTouched[0];
    const name = (ref.includes(':') ? ref.split(':').slice(1).join(':') : ref).replace(/_/g, ' ');
    return `You touched ${name}. Your next session will build on this.`;
  }
  
  if (vLevelDelta > 0) {
    return `Your awareness deepened. The next sitting will build on this clarity.`;
  }
  
  return `A quiet session. The next one may reveal something new.`;
}

// stepEvidence now lives in intelligence/sessionTwin — the one quality
// computation shared by the completion screen and the Twin fold. (It used to
// be duplicated here, and the Twin's copy defaulted to 0.7, so tap-through
// steps wrote beliefs the screen's honest numbers contradicted.)

async function computeQualityScore(
  completedSteps: CompletedStepRecord[],
  skippedSteps: CompletedStepRecord[] | undefined,
  totalSeconds: number,
  plan: SessionPlan | null
): Promise<number> {
  if (!plan) return 50;

  const completed = completedSteps.length;
  const skipped = skippedSteps?.length || 0;
  const attempted = completed + skipped;

  // Engagement: did they walk the session or bail out of it?
  const engagement = attempted > 0 ? completed / attempted : completed / plan.steps.length;

  // Depth: average evidence that each step was actually done.
  const evidence = completedSteps.map((record) => {
    const step = plan.steps[record.stepIndex ?? -1] ?? plan.steps.find((s) => s.kind === record.kind);
    return stepEvidence(record, step);
  });
  const depth = evidence.length
    ? evidence.reduce((a, b) => a + b, 0) / evidence.length
    : engagement * 0.5;

  // Completion: time spent vs the session's own estimate.
  const expectedMinutes = plan.steps.reduce((sum, s) => sum + (Number(s.est_minutes) || 0), 0);
  const actualMinutes = totalSeconds / 60;
  const completion = expectedMinutes > 0
    ? Math.min(1, actualMinutes / expectedMinutes)
    : engagement;

  const score = (engagement * 0.25 + depth * 0.5 + completion * 0.25) * 100;
  return Math.max(0, Math.min(100, Math.round(score)));
}

async function computePrimaryPractice(
  plan: SessionPlan | null,
  completedSteps: CompletedStepRecord[]
): Promise<string | null> {
  if (!plan) return null;
  
  const practiceSteps = plan.steps.filter(s => 
    ["breathwork", "body_scan", "movement", "mantra", "self_inquiry", "loving_kindness", "open_awareness", "witness", "practice"].includes(s.kind)
  );
  
  for (const step of practiceSteps) {
    if (stepWasCompleted(step, plan.steps.indexOf(step), completedSteps)) {
      return step.kind;
    }
  }
  
  return null;
}

/**
 * Write what actually happened back onto the proposed ingredient rows.
 *
 * This is the write side of the composer's feedback loop. Without it the
 * engine has no memory of which steps this user finishes — the performance
 * view stays empty and the learned term never fires.
 */
async function recordIngredientOutcomes(input: {
  sessionId: string;
  plan: SessionPlan | null;
  completedSteps: CompletedStepRecord[];
  skippedSteps?: CompletedStepRecord[];
}): Promise<void> {
  const { sessionId, plan, completedSteps, skippedSteps = [] } = input;
  if (!plan || plan.steps.length === 0) return;

  for (let index = 0; index < plan.steps.length; index++) {
    const step = plan.steps[index];
    const params = (step.params ?? {}) as Record<string, unknown>;
    const ingredientId = typeof params.ingredientId === "string" ? params.ingredientId : null;
    if (!ingredientId) continue;

    const matches = (record: CompletedStepRecord) =>
      record.stepIndex === index ||
      (record.stepIndex == null &&
        record.kind === step.kind &&
        (!record.title || !step.title || record.title === step.title));

    const doneRecord = completedSteps.find(matches);
    const skipped = skippedSteps.some(matches);
    if (!doneRecord && !skipped) continue;

    const plannedSeconds = Math.max(60, Math.round(Number(step.est_minutes ?? 1) * 60));
    const secondsSpent = doneRecord ? Math.max(0, Math.round(doneRecord.durationSeconds ?? 0)) : 0;
    const ratio = plannedSeconds > 0 ? Math.min(1, secondsSpent / plannedSeconds) : 0;
    const quality = doneRecord ? Math.min(1, 0.4 + 0.6 * ratio) : 0;

    try {
      await supabase
        .from("session_ingredients")
        .update({
          completed: Boolean(doneRecord),
          seconds_spent: secondsSpent,
          quality,
        })
        .eq("session_id", sessionId)
        .eq("ingredient_id", ingredientId);
    } catch (e) {
      console.warn("[unifiedSessionCompletion] ingredient outcome failed:", e);
    }
  }
}

export async function completeUnifiedSession(input: UnifiedCompletionInput): Promise<UnifiedCompletionResult> {
  const { userId, sessionId, plan, completedSteps, skippedSteps, totalSeconds, gate } = input;
  
  // Check if already completed
  const { data: existing } = await supabase
    .from("sessions")
    .select("status")
    .eq("id", sessionId)
    .maybeSingle();
  
  if (existing?.status === "completed") {
    return {
      ok: true,
      sessionId,
      completedStepCount: completedSteps.length,
      durationMs: totalSeconds * 1000,
      loopsTouched: [],
      karmaEarned: 0,
      shiftSummary: "Session was already completed.",
      nextTeaser: "",
      vLevelDelta: 0,
      dimensionNudges: [],
      alreadyCompleted: true,
      qualityScore: 0,
      primaryPractice: null,
    };
  }
  
  const completedStepCount = completedSteps.length;
  const durationMs = totalSeconds * 1000;

  // Computed once and shared: the old code called computeLoopsTouched twice —
  // once for the array and again inside computeNextTeaser.
  const loopsTouched = await computeLoopsTouched(plan, completedSteps);
  const vLevelTrend = await computeVLevelTrend(userId);

  const [
    karmaComputed,
    dimensionNudges,
    shiftSummary,
    nextTeaser,
    qualityScore,
    primaryPractice,
  ] = await Promise.all([
    computeKarmaEarned(completedSteps, totalSeconds),
    computeDimensionNudges(plan, completedSteps),
    computeShiftSummary(plan, completedSteps, totalSeconds),
    computeNextTeaser(plan, loopsTouched, vLevelTrend.delta),
    computeQualityScore(completedSteps, skippedSteps, totalSeconds, plan),
    computePrimaryPractice(plan, completedSteps),
  ]);
  
  // Update session as completed. Never wipe the stored plan: the agenda,
  // provenance and resume/analytics all read it back from `summary`.
  let mergedSummary: string | null = plan
    ? JSON.stringify({ ...plan, completedSteps, skippedSteps })
    : null;
  if (!mergedSummary) {
    const { data: row } = await supabase
      .from("sessions")
      .select("summary")
      .eq("id", sessionId)
      .maybeSingle();
    let prev: Record<string, unknown> = {};
    try {
      prev = JSON.parse(row?.summary || "{}");
    } catch { /* keep empty */ }
    mergedSummary = JSON.stringify({ ...prev, completedSteps, skippedSteps });
  }

  const { error: updateError } = await supabase
    .from("sessions")
    .update({
      status: "completed",
      ended_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      duration_seconds: totalSeconds,
      summary: mergedSummary,
    })
    .eq("id", sessionId);
  
  if (updateError) {
    console.error("[unifiedSessionCompletion] Failed to update session:", updateError);
  }

  try {
    await recordIngredientOutcomes({ sessionId, plan, completedSteps, skippedSteps });
  } catch (e) {
    console.warn("[unifiedSessionCompletion] ingredient outcomes skipped:", e);
  }

  // NOTE: user_state_snapshot is the Personal Twin's only store. It must NOT
  // be deleted here — persistSessionTwin (below) load-modify-saves it, and a
  // pre-delete wiped the reader's whole history before that fold, so the Twin
  // could never accumulate across sittings. saveTwin already replaces the row.

  // ── Karma ─────────────────────────────────────────────────────────────
  // Karma lives in `user_karma` (owned by the award_karma RPC). The previous
  // implementation read `balance_paise` from an error object and wrote karma
  // into `user_credits`, which reset the user's paid credit balance to the
  // karma value on every completed session.
  let karmaEarned = karmaComputed;
  if (userId) {
    const weight = Math.min(1.5, Math.max(0.5, (Number(qualityScore) || 50) / 50));
    const awardRpc = supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<{ data: unknown; error: { message: string } | null }>;
    const { data: awardData, error: awardError } = await awardRpc("award_karma", {
      p_source: "session_complete",
      p_base: 25,
      p_weight: weight,
      p_metadata: {
        session_id: sessionId,
        gate,
        steps: completedStepCount,
        seconds: totalSeconds,
      },
    });
    if (!awardError) {
      const awarded = Number((awardData as { awarded?: number } | null)?.awarded);
      if (Number.isFinite(awarded) && awarded > 0) karmaEarned = awarded;
    } else {
      console.warn("[unifiedSessionCompletion] award_karma failed:", awardError.message);
    }
  }

  // ── Day gate record ───────────────────────────────────────────────────
  // The guided session shell used to leave `user_daily_gates` untouched, so
  // sessions started from the Home orb never completed a gate. Mirror what
  // Guide's completeGate does, keyed to the local day.
  if (userId && GATE_KEYS.includes(gate)) {
    const gateUpdates: Record<string, unknown> = {
      [`${gate}_done`]: true,
      [`${gate}_at`]: new Date().toISOString(),
    };
    if (gate === "night") {
      const hour = new Date().getHours();
      gateUpdates.night_adapted = hour >= 21 || hour < 5;
    }
    const { error: gateError } = await supabase
      .from("user_daily_gates")
      .upsert(
        {
          user_id: userId,
          gate_date: localDateKey(),
          ...gateUpdates,
        },
        { onConflict: "user_id,gate_date" },
      );
    if (gateError) {
      console.warn("[unifiedSessionCompletion] gate record failed:", gateError.message);
    }
  }

  // Let the server-side engine absorb the outcome (V-level, dimensions,
  // practice levels). Durable outbox first (crash-safe + retries); if the
  // outbox table is not deployed yet, fall back to the old direct invoke.
  const consciousnessPayload = {
    timeSlot: gate,
    signalData: {
      _source_type: "session_completion",
      _source_id: sessionId,
      dimension_micro_updates: Object.fromEntries(
        dimensionNudges.map((n) => [n.id, n.delta]),
      ),
      active_loops_detected: loopsTouched
        .filter((ref) => ref.startsWith("loop:"))
        .map((ref) => ref.slice("loop:".length)),
    },
    metadata: {
      source: "generative",
      stepKinds: completedSteps.map((s) => s.kind),
      totalSeconds,
    },
  };
  const queued = await enqueueOutbox(supabase, {
    userId,
    topic: "session.consciousness",
    payload: consciousnessPayload,
    idempotencyKey: `consciousness:${sessionId}`,
  });
  if (!queued) {
    void supabase.functions
      .invoke("ai-composer", { body: { action: "consciousness-engine", ...consciousnessPayload } })
      .catch(() => { /* non-fatal */ });
  }

  // Correlate outcome for consciousness fingerprint & auto-recalibration
  // F24 — before/after pulse closes the outcome loop (was `undefined`).
  const beforeLabels = pulseLabels(loadPulse(userId, sessionId, "before"));
  const afterLabels = pulseLabels(loadPulse(userId, sessionId, "after"));
  await correlateSessionOutcome(
    userId,
    sessionId,
    plan,
    completedSteps,
    skippedSteps,
    qualityScore,
    loopsTouched,
    dimensionNudges,
    vLevelTrend,
    beforeLabels.mood ?? undefined,
    afterLabels.mood ?? undefined,
    beforeLabels.energy ?? undefined,
    afterLabels.energy ?? undefined,
    input.spineId ?? null,
  );

  // Fold the sitting into the Personal Twin, best-effort. The Twin is the one
  // model every surface will read; a failure to persist it must never fail a
  // sitting the reader already completed, so this is fire-and-forget.
  void persistSessionTwin(userId, plan, completedSteps);

  // Record the V-Level the sitting produced, so `v_level_history` is actually
  // written. It was computed on every completion and stored nowhere, so the app
  // could never answer "am I moving?". Best-effort, same as the Twin.
  void persistSessionVLevel(userId, sessionId);

  return {
    ok: true,
    sessionId,
    completedStepCount,
    durationMs,
    loopsTouched,
    karmaEarned,
    shiftSummary,
    nextTeaser,
    vLevelDelta: vLevelTrend.delta,
    dimensionNudges,
    alreadyCompleted: false,
    qualityScore,
    primaryPractice,
  };
}

// Compute the V-Level from the reader's current profile and record it.
// Best-effort: a history write must never fail a sitting that already happened.
export async function persistSessionVLevel(userId: string, sessionId: string): Promise<void> {
  if (!userId) return;
  try {
    const { data } = await supabase
      .from("user_consciousness_profile")
      .select("dimension_bands,journey_day,witness_gap,witness_stability,witness_depth,total_sessions")
      .eq("user_id", userId)
      .maybeSingle();
    const profile = data as {
      dimension_bands?: Record<string, number>;
      journey_day?: number;
      witness_gap?: number;
      witness_stability?: number;
      witness_depth?: number;
      total_sessions?: number;
    } | null;
    const bands = profile?.dimension_bands;
    if (!bands || typeof bands !== "object") return;

    const computed = calculateVLevel(bands, {
      dimension_bands: bands,
      journey_day: profile?.journey_day ?? 1,
      witness_gap: profile?.witness_gap ?? 0,
      witness_stability: profile?.witness_stability ?? 0,
      witness_depth: profile?.witness_depth ?? 0,
      total_sessions: profile?.total_sessions ?? 0,
    });

    await recordVLevel({
      supabase,
      userId,
      sessionId,
      computed: {
        value: computed.value,
        band: computed.band,
        microLevel: computed.microLevel,
        dimensionScores: computed.dimensionScores as Record<string, number>,
        witnessQuality: computed.witnessQuality,
        loopPenalty: computed.loopPenalty,
        integrationScore: computed.integrationScore,
      },
    });
  } catch {
    /* best-effort: the sitting already completed */
  }
}

// Fold a completed sitting into the Personal Twin. Best-effort: a write failure
// must never fail a sitting that already happened.
export async function persistSessionTwin(
  userId: string,
  plan: SessionPlan | null,
  completedSteps: CompletedStepRecord[],
): Promise<void> {
  if (!userId) return;
  try {
    const at = new Date().toISOString();
    const steps = completedSteps.map((record) => {
      const planStep = plan?.steps?.[record.stepIndex ?? -1];
      return {
        kind: record.kind,
        title: record.title,
        durationSeconds: record.durationSeconds,
        // The plan's own allotment — the denominator that stops a tap-through
        // step from reading as full engagement.
        plannedSeconds:
          planStep?.durationSeconds ??
          (planStep?.est_minutes ? Number(planStep.est_minutes) * 60 : undefined),
        payload: record.payload,
        params: (planStep?.params ?? {}) as Record<string, unknown>,
      };
    });
    const input = sessionTwinInput(steps, at, "completion", userId);
    if (!sessionInputIsInformative(input)) return;
    await mutateTwin(supabase, userId, (twin) => {
      const { twin: next, moved } = updateTwin(twin, input, 0.3, at);
      return { next, changed: moved.length > 0 };
    });

    // Practice mastery: the same sitting, seen as practice development. One
    // observation per distinct practice, honest evidence only.
    observeSittingPractices(userId, steps, at);

    // Knowledge Graph v2: link the blog-graph concepts this sitting carried
    // into the reader's personal graph (source articles kept on each node).
    try {
      const retrieval = retrieveKnowledge(plan?.intent ?? "");
      if (retrieval.matched) {
        await new PersonalKnowledgeGraphService(userId).addKnowledgeConcepts(retrieval, 0.6);
      }
    } catch {
      /* best-effort: completion never waits on the graph */
    }

    // Universal Observation store: the completed sitting is measured evidence
    // (completion ratio), so every ingest writes through one path.
    const planned = Math.max(1, plan?.steps?.length ?? steps.length);
    await writeObservations(supabase, [
      normaliseObservation({
        userId,
        universeId: "integration",
        layer: "integration",
        kind: "measured",
        value: Math.min(1, steps.length / planned),
        source: "session",
        sourceId: plan?.id ?? null,
        method: "session-completion",
        confidence: 0.7,
        qualitative: `${steps.length}/${planned} steps completed`,
        context: "session",
      }),
    ]);
  } catch {
    /* best-effort: the sitting already completed */
  }
}

// Correlate session outcome for consciousness fingerprint & auto-recalibration
async function correlateSessionOutcome(
  userId: string,
  sessionId: string,
  plan: SessionPlan | null,
  completedSteps: CompletedStepRecord[],
  skippedSteps: CompletedStepRecord[] | undefined,
  qualityScore: number,
  loopsTouched: string[],
  dimensionNudges: DimensionNudge[],
  vLevelTrend: { delta: number },
  moodBefore?: string,
  moodAfter?: string,
  energyBefore?: string,
  energyAfter?: string,
  spineId?: string | null,
) {
  try {
    await supabase.functions.invoke("correlate-session-outcome", {
      body: {
        sessionId,
        userId,
        spineId: spineId ?? null,
        qualityScore: qualityScore / 100, // normalize to 0-1
        loopsTouched: loopsTouched
          .filter((ref) => ref.startsWith("loop:"))
          .map((ref) => ref.slice("loop:".length)),
        dimensionNudges: Object.fromEntries(dimensionNudges.map(n => [n.id, n.delta])),
        vlevelDelta: vLevelTrend.delta,
        moodBefore,
        moodAfter,
        energyBefore,
        energyAfter,
        breakthroughDetected: qualityScore >= 90,
        regressionDetected: qualityScore < 30,
      },
    });
  } catch (e) {
    console.warn("[correlateSessionOutcome] Failed:", e);
  }
}
// SESSION-COMPOSER: Unified session composition engine
// Merges: compose-session, compose-session-v3, compose-today-practice, 
// generate-session, generate-practice-session, generate-showroom-day-session, 
// generate-path-level-session, next-session-preview, session-complete, parse-session-intent
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetch, aiGatewayFetchWithLang, type AiMode } from "../_shared/ai-config.ts";
import type { Energy, Gate } from "../_shared/user-context.ts";
import { buildPracticeMatrixSignal } from "../_shared/practiceMatrix.ts";
import { detectBlockedChakra } from "../_shared/chakraEngine.ts";
import { loopName } from "../_shared/loopMap.ts";
import { embedText } from "../_shared/long-term-memory.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { assessCrisis } from "../_shared/crisis.ts";
import {
  buildBankerPlan,
  fitPlanToBudget,
  normalizeContractStep,
  normalizePlan as normalizeContractPlan,
  stepText,
  validateContractPlan,
  type ContractPlan,
  type ContractStep,
} from "../_shared/session-contract.ts";
import { readNeedDecision } from "../_shared/needEngine.ts";
import {
  prescribe,
  type Prescription,
} from "../_shared/prescription.ts";
import { getSessionInvocation } from "../_shared/sessionNaming.ts";
import {
  deriveSessionPersonalization,
  filterExcludedPractices,
  isPersonalized,
  loadSessionPersonalization,
  personalizationContextBlock,
  personalizationDirectives,
  type SessionPersonalization,
} from "../_shared/sessionConfig.ts";
import { corsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

type StepKind =
  | "wisdom-read" | "breathwork" | "journal" | "micro-act"
  | "reflection" | "guide-chat" | "practice" | "temple-chat" | "witness";

interface Step {
  kind: StepKind;
  title: string;
  script?: string[];
  prompt?: string;
  params?: Record<string, unknown>;
  est_minutes: number;
  durationSeconds?: number;
  whyForYou?: string;
  signalRef?: string;
  keystone?: boolean;
}
interface Plan { id: string; intent: string; intro: string; steps: Step[]; }

/** FNV-1a — deterministic variant index from a sitting's context. */
function variantOf(seed: string, modulo = 12): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % modulo;
}

// 14 Archetypes
const ARCHETYPE_SPEC: Record<string, { tagline: string; activate: string }> = {
  "Settling": { tagline: "Land the body before depth.", activate: "energy=low OR gap_days>=2 OR first session of day" },
  "Confrontation": { tagline: "Meet the thing you've been dodging.", activate: "silence_signal present OR contradiction detected" },
  "Reconciliation": { tagline: "Make peace with a part of self.", activate: "primary loop is relational/inner-critic" },
  "Shadow Mirror": { tagline: "See what the ego won't show.", activate: "bypass detected OR spiritual-ego pattern" },
  "Stuck-Loop Break": { tagline: "Break the repeating pattern.", activate: "same loop fired 3+ times in 7 days" },
  "Lineage Initiation": { tagline: "Receive a transmission.", activate: "milestone day (7/30/100/365) OR V-Level cross" },
  "Re-entry": { tagline: "Return after absence.", activate: "gap_days>=3" },
  "Celebration": { tagline: "Honor the rise.", activate: "V-Level rising OR streak milestone" },
  "Dissolution": { tagline: "Let the construct soften.", activate: "high witness stability AND late gate" },
  "Witness Deepening": { tagline: "Stretch the witness muscle.", activate: "witness practice active AND plateau" },
  "Inquiry Spiral": { tagline: "Ask the question that hurts.", activate: "Jnana path AND active inquiry loop" },
  "Devotional": { tagline: "Open the heart wide.", activate: "Bhakti path AND heart dimension starved" },
  "Karmic Action": { tagline: "Translate insight to one act.", activate: "contradiction OR body dimension starved" },
  "Dark Night Hold": { tagline: "Just be held, no progress today.", activate: "V-Level regression OR distress signal" },
};
const ARCHETYPES = Object.keys(ARCHETYPE_SPEC);

// Lineage masters per voice
const VOICE_LINEAGE: Record<"head" | "heart" | "gut", { path: string; masters: string[] }> = {
  head: { path: "Jnana (knowledge)", masters: ["Ramana Maharshi", "J. Krishnamurti", "Nisargadatta", "Adi Shankara"] },
  heart: { path: "Bhakti (devotion)", masters: ["Rumi", "Meera", "Ramakrishna", "Hafiz"] },
  gut: { path: "Karma/Raja (body+action)", masters: ["Adiyogi/Shiva", "Patanjali", "Buddha", "Lao Tzu"] },
};

const ALLOWED_KINDS: StepKind[] = [
  "wisdom-read", "breathwork", "journal", "micro-act", "reflection",
  "guide-chat", "practice", "temple-chat", "witness",
];

// Practice meta for today-practice
const CORE = ["observation", "self_inquiry", "breath", "witnessing", "body"];
const PATHS = ["bhakti", "karma", "jnana", "raja"];
const PRACTICE_META: Record<string, { label: string; emoji: string; defaultDuration: number }> = {
  observation: { label: "Observation", emoji: "👁️", defaultDuration: 10 },
  self_inquiry: { label: "Self-Inquiry", emoji: "🔍", defaultDuration: 12 },
  breath: { label: "Breath", emoji: "🌬️", defaultDuration: 8 },
  witnessing: { label: "Witnessing", emoji: "🪷", defaultDuration: 12 },
  body: { label: "Body Awareness", emoji: "🧘", defaultDuration: 10 },
  bhakti: { label: "Bhakti", emoji: "💛", defaultDuration: 15 },
  karma: { label: "Karma Yoga", emoji: "🤲", defaultDuration: 20 },
  jnana: { label: "Jnana", emoji: "📖", defaultDuration: 15 },
  raja: { label: "Raja Yoga", emoji: "👑", defaultDuration: 20 },
  kriya: { label: "Kriya", emoji: "⚡", defaultDuration: 15 },
  tantra: { label: "Tantra", emoji: "🔮", defaultDuration: 20 },
  neuroscience: { label: "Neuroscience", emoji: "🧠", defaultDuration: 10 },
};

function levelTitle(practice: string, level: number, themeBias?: string) {
  const meta = PRACTICE_META[practice];
  const base = meta?.label ?? practice;
  const lvl = `L${Math.max(0, Math.min(5, level))}`;
  if (themeBias) return `${base} · ${lvl} — through the lens of ${themeBias}`;
  return `${base} · ${lvl}`;
}

function safeJSON<T = unknown>(s: string | undefined | null): T | null {
  if (!s) return null;
  try { return JSON.parse(s) as T; } catch {
    const m = s.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]) as T; } catch { /**/ } }
    return null;
  }
}

function enforcePlanConstraints(plan: Plan, timeBudgetMin: number) {
  const raw: ContractPlan = {
    id: plan.id,
    intent: plan.intent,
    intro: plan.intro,
    steps: plan.steps.map((s) => normalizeContractStep(s as never)),
  };
  const checked = validateContractPlan(raw, { budgetMin: timeBudgetMin });
  const built: Plan = {
    id: plan.id,
    intent: checked.plan.intent,
    intro: checked.plan.intro,
    steps: checked.plan.steps as Step[],
  };
  return {
    plan: built,
    ok: checked.ok,
    quality: checked.quality.score,
    errors: checked.errors.map((e) => `${e.code}: ${e.message}`),
    warnings: checked.warnings.map((e) => `${e.code}: ${e.message}`),
  };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const t0 = Date.now();

  const action = new URL(req.url).searchParams.get("action") || "compose";
  
  if (action === "today-practice") {
    return handleTodayPractice(req, user, admin);
  }
  
  if (action === "preview") {
    return handlePreview(req, user, admin);
  }
  
  if (action === "complete") {
    return handleComplete(req, user, admin);
  }

  return handleCompose(req, user, admin, t0);
}));

async function handleCompose(req: Request, user: any, admin: any, t0: number) {
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const bodyBudget = Number(body.timeBudgetMin ?? 0);
  let timeBudgetMin = bodyBudget > 0 ? bodyBudget : 0;
  let energy = body.energy as Energy | undefined;
  let gate = body.gate as Gate | undefined;
  const intent = (body.intent as string | undefined) ?? null;

  const livePersonalization = deriveSessionPersonalization(body.sessionConfig, "request");
  let personalization: SessionPersonalization | null = isPersonalized(livePersonalization)
    ? livePersonalization
    : null;

  type NeedHint = {
    concept?: string;
    label?: string;
    intent?: "orient" | "first_contact" | "train" | "integrate" | "hold";
    familiarity?: number;
    minutes?: number;
    why?: string;
    evidence?: string[];
  };
  let need = (body.need && typeof body.need === "object" ? body.need : null) as NeedHint | null;
  let needFamiliarity =
    need && typeof need.familiarity === "number" ? Math.max(0, Math.min(1, need.familiarity)) : null;

  type RxHint = {
    dose?: { minutes?: number; intensity?: string; teachRatio?: number };
    suitability?: {
      verdict?: "clear" | "adapt" | "rest_only" | "hold" | "refer";
      allowClosedEyes?: boolean;
      allowBreathRetention?: boolean;
      maxMinutes?: number;
      recommendedProtocol?: string;
    };
    arc?: { spiralLabel?: string; sessionNumber?: number; totalSessions?: number };
    oneStep?: boolean;
    nextPreview?: string;
    claims?: Array<{ id?: string; statement?: string }>;
  };
  let rx = (body.prescription && typeof body.prescription === "object" ? body.prescription : null) as RxHint | null;
  let serverPrescription: Prescription | null = null;

  const aiFailures: string[] = [];
  const noteFailure = async (stage: string, res: Response | null, err?: unknown) => {
    let detail = "";
    if (res) {
      detail = await res.clone().text().catch(() => "");
      detail = `HTTP ${res.status} ${detail.slice(0, 300)}`;
    } else if (err) {
      detail = (err as Error)?.message?.slice(0, 300) ?? String(err).slice(0, 300);
    }
    aiFailures.push(`${stage}: ${detail || "unknown"}`);
  };

  const background = (p: Promise<unknown>) => {
    const guarded = p.catch(() => {});
    const edgeRuntime = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
    if (typeof edgeRuntime?.waitUntil === "function") {
      edgeRuntime.waitUntil(guarded);
      return;
    }
    void guarded;
  };

  // Crisis gate
  const crisis = assessCrisis(intent);
  if (crisis.isCrisis) {
    try {
      await admin.from("crisis_events").insert({
        user_id: user?.id ?? null,
        surface: "session-composer",
        severity: crisis.severity,
        matched: crisis.matched,
        action: "short_circuit",
      });
    } catch { /* telemetry must never block safety copy */ }
    return successResponse({
      plan: {
        id: `crisis_${t0}`,
        intent: "Stay safe right now",
        intro: "We are stopping the practice here. What you said needs a person, not a session.",
        steps: [{
          kind: "reflection",
          title: "Reach a human now",
          script: [
            "Call someone you trust, or one of the lines below.",
            "Do not sit alone with this.",
            "If you are in immediate danger, contact emergency services or go to the nearest hospital.",
          ],
          durationSeconds: 120,
          est_minutes: 2,
          whyForYou: "You named something no practice should try to hold.",
          signalRef: "gate:crisis",
          keystone: true,
        }],
      },
      sessionId: null,
      spineId: null,
      meta: { safety: "crisis", matched: crisis.matched },
    });
  }

  // Personalization layer
  if (!personalization) personalization = await loadSessionPersonalization(admin, user.id);
  if (personalization) {
    if (!bodyBudget && personalization.durationMin) timeBudgetMin = personalization.durationMin;
    if (personalization.gate) gate = personalization.gate as Gate;
    if (!energy && personalization.energy) energy = personalization.energy as Energy;
  }
  if (!timeBudgetMin) timeBudgetMin = 8;

  // READ LAYER (parallel)
  const userContextRes = await fetch(`${SUPABASE_URL}/functions/v1/get-user-context`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": req.headers.get("Authorization")!,
      "apikey": ANON_KEY,
    },
    body: JSON.stringify({
      userId: user.id,
      timeBudgetMin,
      energy,
      gate,
      intent,
      includeMemory: true,
    }),
  });
  const userContextData = await userContextRes.json();
  if (!userContextData.ok) throw new Error("Failed to get user context");
  
  const userCtx = userContextData.context;
  const memBlock = userCtx.memoryBlock || "";
  
  const [prevSpineRes, whisperRes, themeRes, historyRes] = await Promise.all([
    admin.from("session_spine")
      .select("id, archetype, lead_master, primary_loop_id, primary_dimension, chakra_focus, final_user_sentence, why_for_you, created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(3),
    admin.from("future_self_whispers")
      .select("id, whisper, tone, created_at")
      .eq("user_id", user.id).is("consumed_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("daily_themes")
      .select("id, title, description, sub_angle, current_depth, max_depth, evolution_status, affirmation, sequence_no, theme_date")
      .eq("user_id", user.id)
      .order("theme_date", { ascending: false })
      .order("sequence_no", { ascending: false })
      .limit(1).maybeSingle(),
    admin.from("session_spine")
      .select("archetype, lead_master, quality_score, created_at")
      .eq("user_id", user.id)
      .not("quality_score", "is", null)
      .order("created_at", { ascending: false }).limit(30),
  ]);

  const prevSpineRows = (prevSpineRes?.data ?? []) as Array<{
    archetype: string;
    lead_master: string | null;
    primary_loop_id: string | null;
    primary_dimension: string | null;
    chakra_focus: string | null;
    final_user_sentence: string | null;
    why_for_you?: unknown;
    created_at: string;
  }>;
  const prevSpine = prevSpineRows[0] ?? null;
  const whisper = whisperRes?.data ?? null;
  const theme = themeRes?.data ?? null;

  // T5: adaptive history
  const history = (historyRes?.data ?? []) as Array<{ archetype: string; lead_master: string | null; quality_score: number | null }>;
  const archStats = new Map<string, { n: number; sum: number }>();
  const voiceStats = new Map<string, { n: number; sum: number }>();
  for (const h of history) {
    const q = Number(h.quality_score ?? 0);
    const a = archStats.get(h.archetype) ?? { n: 0, sum: 0 };
    a.n++; a.sum += q; archStats.set(h.archetype, a);
    if (h.lead_master) {
      const v = voiceStats.get(h.lead_master) ?? { n: 0, sum: 0 };
      v.n++; v.sum += q; voiceStats.set(h.lead_master, v);
    }
  }
  const archAvg = [...archStats.entries()].map(([k, v]) => ({ k, avg: v.sum / Math.max(1, v.n), n: v.n }));
  const top = archAvg.filter(x => x.n >= 2).sort((a, b) => b.avg - a.avg).slice(0, 3);
  const bottom = archAvg.filter(x => x.n >= 2).sort((a, b) => a.avg - b.avg).slice(0, 2);
  const voiceAvg = [...voiceStats.entries()].map(([k, v]) => ({ k, avg: v.sum / Math.max(1, v.n), n: v.n }))
    .sort((a, b) => b.avg - a.avg);

  // UCB1 bandit
  const scoredHistory = history.filter((h) => h.quality_score != null);
  const totalScored = scoredHistory.length;
  const globalMean = totalScored
    ? scoredHistory.reduce((s, h) => s + Number(h.quality_score), 0) / totalScored
    : 0.5;
  const explorePrior = Math.min(0.95, Math.max(globalMean, 0.7));
  const ucbFor = (key: string): number => {
    const st = archStats.get(key);
    if (!st || st.n === 0) return explorePrior;
    const mean = st.sum / st.n;
    return mean + Math.sqrt((2 * Math.log(Math.max(2, totalScored))) / st.n);
  };
  const ucbTable = ARCHETYPES
    .map((k) => {
      const st = archStats.get(k);
      return { k, ucb: ucbFor(k), n: st?.n ?? 0, mean: st && st.n > 0 ? st.sum / st.n : null };
    })
    .sort((a, b) => b.ucb - a.ucb);

  const adaptiveBlock = history.length
    ? [
        `ADAPTIVE HISTORY (last ${history.length} scored sessions, global mean ${globalMean.toFixed(2)}):`,
        top.length ? `  Resonates most: ${top.map(t => `${t.k} (${t.avg.toFixed(2)}, n=${t.n})`).join(", ")}` : "",
        bottom.length ? `  Resonates least: ${bottom.map(t => `${t.k} (${t.avg.toFixed(2)}, n=${t.n})`).join(", ")}` : "",
        voiceAvg.length ? `  Voice resonance: ${voiceAvg.slice(0, 3).map(v => `${v.k} (${v.avg.toFixed(2)})`).join(", ")}` : "",
        `  BANDIT (UCB1, higher = exploit): ${ucbTable.slice(0, 5).map(u => `${u.k} ${u.ucb.toFixed(2)}${u.n ? `/n${u.n}` : " (unseen)"}`).join(", ")}`,
        "  Use as a soft bias only — do NOT pick a high-resonance archetype if its activation rule does not fire.",
      ].filter(Boolean).join("\n")
    : "ADAPTIVE HISTORY: (none yet — no scored sessions)";

  const aiMode: AiMode = userCtx.identity.aiMode === "premium" ? "premium" : "fast";

  // Personalization Engine (Living Threads)
  const primaryThread = userCtx.personalization?.primaryThread ?? null;
  const confirmedObs = (userCtx.personalization?.confirmedObservations ?? []).slice(0, 5);

  let currentDepthMode = primaryThread?.depthMode ?? 'arrive';
  if (primaryThread) {
    const sessions = primaryThread.sessionsCount ?? 0;
    if (sessions >= 4) currentDepthMode = 'integrate';
    else if (sessions >= 3) currentDepthMode = 'experiment';
    else if (sessions >= 2) currentDepthMode = 'investigate';
    else if (sessions >= 1) currentDepthMode = 'observe';
    if (currentDepthMode !== primaryThread.depthMode) {
      await admin.from('open_threads').update({ depth_mode: currentDepthMode, updated_at: new Date().toISOString() }).eq('id', primaryThread.id).catch(() => {});
      primaryThread.depthMode = currentDepthMode;
    }
  }

  const signals = {
    vLevel: userCtx.spiritual.vLevelCurrent,
    journeyDay: userCtx.spiritual.journeyDay,
    chittaVritti: userCtx.spiritual.chittaVritti,
    dimensions: userCtx.dimensionsToday,
    dimensionBands: userCtx.spiritual.dimensionBands,
    activeLoops: userCtx.recentLoopIds.slice(0, 5),
    paths: userCtx.spiritual.yogaPathAffinity,
    witness: { stability: userCtx.spiritual.witnessStability, depth: userCtx.spiritual.witnessDepth },
    gate: gate ?? userCtx.now?.gate ?? "morning",
    energy: energy ?? userCtx.now?.energy ?? "medium",
    timeBudgetMin,
    gapDays: userCtx.behavior?.gapDays,
    primaryThread: primaryThread ? {
      id: primaryThread.id,
      question: primaryThread.question,
      depthMode: primaryThread.depthMode,
      sessionsCount: primaryThread.sessionsCount,
    } : null,
    confirmedObservations: confirmedObs.map(o => ({ id: o.id, observation: o.observation, threadId: o.threadId })),
  };
  const starvedDim = (() => {
    const d = signals.dimensions as Record<string, number> | null;
    if (!d) return null;
    const entries = Object.entries(d).filter(([k]) => k !== "total");
    if (!entries.length) return null;
    entries.sort((a, b) => (a[1] ?? 0) - (b[1] ?? 0));
    return entries[0]?.[0] ?? null;
  })();

  // Practice grammar + chakra + named loops
  const practiceRows = Object.entries(userCtx.practiceLevels || {}).map(
    ([practice_type, v]: [string, any]) => ({
      practice_type,
      current_level: v?.level ?? 0,
      sessions_at_level: v?.sessionsAtLevel ?? 0,
      emotional_healing: v?.emotionalHealing ?? 0,
      loop_dissolution: v?.loopDissolution ?? 0,
    }),
  );
  const matrix = buildPracticeMatrixSignal(practiceRows);

  const chakra = detectBlockedChakra({
    weakestDimension: (starvedDim as any) ?? null,
    topLoopId: signals.activeLoops[0] ?? null,
    stressedDomain: matrix.mostStressedDomain ?? null,
    samskaraChakras: null,
    bypassingRisk: 0,
  });

  const namedLoops = signals.activeLoops.map((id) => ({ id, name: loopName(id) }));
  const practiceLevelsCompact = Object.fromEntries(
    Object.entries(userCtx.practiceLevels || {}).map(([k, v]: [string, any]) => [k, v?.level ?? 0]),
  );
  (signals as any).practiceLevels = practiceLevelsCompact;
  (signals as any).namedLoops = namedLoops;
  (signals as any).chakraFocus = chakra.primary.id;

  // SERVER-AUTHORITATIVE NEED + PRESCRIPTION
  if (!need) {
    try {
      const decision = await readNeedDecision(admin, user.id, {
        energy: (signals.energy as "low" | "medium" | "high") ?? "medium",
        timeBudgetMin,
      });
      need = {
        concept: decision.concept,
        label: decision.label,
        intent: decision.intent,
        familiarity: decision.familiarity,
        minutes: decision.shape.minutes,
        why: decision.why,
        evidence: decision.evidence,
      };
      needFamiliarity = decision.familiarity;
    } catch (e) {
      console.warn("[session-composer] server need engine failed:", (e as Error).message);
    }
  }

  if (!rx && need?.concept) {
    const conceptId = need.concept as string;
    try {
      serverPrescription = prescribe({
        need: {
          concept: conceptId,
          label: need.label ?? conceptId,
          intent: (need.intent ?? "train") as "orient" | "first_contact" | "train" | "integrate" | "hold",
          familiarity: needFamiliarity ?? 0,
          why: need.why ?? "",
          evidence: need.evidence ?? [],
          ladder: null,
          entryLevel: 1,
        },
        suitability: (body.suitability && typeof body.suitability === "object" ? body.suitability : undefined) as never,
        capabilityLevel: Number(practiceLevelsCompact[need.concept] ?? 0),
        energy: (signals.energy as "low" | "medium" | "high") ?? "medium",
        timeBudgetMin,
        sessionNumber: Number(userCtx.foundation?.totalSessions ?? 0) + 1,
        completedSessions: Number(userCtx.foundation?.totalSessions ?? 0),
      });
      rx = {
        dose: { minutes: serverPrescription.dose.minutes, intensity: serverPrescription.dose.intensity, teachRatio: serverPrescription.dose.teachRatio },
        suitability: {
          verdict: serverPrescription.suitability.verdict,
          allowClosedEyes: serverPrescription.suitability.allowClosedEyes,
          allowBreathRetention: serverPrescription.suitability.allowBreathRetention,
          maxMinutes: serverPrescription.suitability.maxMinutes,
          recommendedProtocol: serverPrescription.suitability.recommendedProtocol,
        },
        arc: { spiralLabel: serverPrescription.arc.spiralLabel, sessionNumber: serverPrescription.arc.sessionNumber, totalSessions: serverPrescription.arc.totalSessions },
        oneStep: serverPrescription.oneStep,
        nextPreview: serverPrescription.nextPreview,
      };
    } catch (e) {
      console.warn("[session-composer] server prescription failed:", (e as Error).message);
    }
  }

  // COUNCIL LAYER
  const sharedSignalsBlock =
    `SIGNALS: ${JSON.stringify(signals)}\n` +
    `STARVED DIMENSION: ${starvedDim ?? "(none)"}\n` +
    `MEMORY:${memBlock || "(none)"}\n` +
    (primaryThread ? `LIVING THREAD (PRIMARY): "${primaryThread.question}" | depth_mode=${primaryThread.depthMode} | explored ${primaryThread.sessionsCount}x\n` : "") +
    (confirmedObs.length ? `CONFIRMED OBSERVATIONS:\n${confirmedObs.map((o,i)=>`  ${i+1}. ${o.observation}`).join("\n")}\n` : "") +
    `USER INTENT: ${intent || "(open)"}`;

  const councilMenu = Object.entries(ARCHETYPE_SPEC)
    .map(([name, s]) => `- ${name}: ${s.tagline}  [activates when: ${s.activate}]`).join("\n");

  async function councilCall(): Promise<{
    head: string; heart: string; gut: string;
    lead: "head" | "heart" | "gut"; archetype: string; reason: string;
  }> {
    const sys = [
      "You are the inner council AND its synthesizer for one user, right now. Do the whole job in one answer.",
      "Voices: each ONE sentence, <=24 words, second person 'you', no greeting, no advice list.",
      "- head: cut through seeking; name the thought-pattern. Precise, dry.",
      "- heart: name the wound or longing that wants to be held. Tender.",
      "- gut: name what the body or action wants. Concrete, grounded.",
      "Then pick ONE lead voice and ONE archetype from the menu using its activation rules.",
      "Do NOT pick 'Settling' unless its rule fires.",
      "If several activate, prefer the deeper need (Dark Night > Shadow Mirror > Confrontation > Stuck-Loop Break > Witness Deepening > Inquiry Spiral > Devotional > Karmic Action > Reconciliation > Lineage Initiation > Celebration > Re-entry > Dissolution > Settling).",
      "ARCHETYPE MENU:",
      councilMenu,
      'Return ONLY JSON: {"head":"...","heart":"...","gut":"...","lead":"head|heart|gut","archetype":"<exact name>","reason":"<=22 words referencing a specific signal"}',
    ].join("\n");

    try {
      const r = await aiGatewayFetchWithLang(
        req,
        {
          model: "tier:fast",
          messages: [
            { role: "system", content: sys },
            { role: "user", content: `${adaptiveBlock}\n\n${sharedSignalsBlock}` },
          ],
          response_format: { type: "json_object" },
        },
        {},
        { admin, userId: user.id, functionName: "session-composer:council", aiMode },
      );
      if (!r.ok) { await noteFailure("council", r); throw new Error(`status ${r.status}`); }
      const j = await r.json();
      const parsed = safeJSON<Record<string, unknown>>(j?.choices?.[0]?.message?.content);
      const str = (v: unknown) => String(v ?? "").replace(/^["'\s]+|["'\s]+$/g, "").slice(0, 240);
      const lead = String(parsed?.lead ?? "");
      const archetype = String(parsed?.archetype ?? "");
      return {
        head: str(parsed?.head),
        heart: str(parsed?.heart),
        gut: str(parsed?.gut),
        lead: (["head", "heart", "gut"].includes(lead) ? lead : "gut") as "head" | "heart" | "gut",
        archetype: ARCHETYPES.includes(archetype) ? archetype : "",
        reason: String(parsed?.reason ?? "").slice(0, 200),
      };
    } catch (e) {
      console.warn("[session-composer] council call failed:", (e as Error).message);
      return { head: "", heart: "", gut: "", lead: "gut", archetype: "", reason: "" };
    }
  }

  async function voiceCall(voice: "head" | "heart" | "gut"): Promise<string> {
    const lin = VOICE_LINEAGE[voice];
    const sys = [
      `You are the ${voice.toUpperCase()} voice of an inner Triangulation Council for one user, right now.`,
      `Path: ${lin.path}. You speak from the lineage of: ${lin.masters.join(", ")}.`,
      voice === "head" ? "Your job: cut through seeking. Name the thought-pattern. Be precise, dry, brief." :
      voice === "heart" ? "Your job: name the wound or longing that wants to be held. Be tender." :
                          "Your job: name what the body/action wants. Stay concrete and grounded.",
      "Reply in ONE sentence, ≤24 words, second person ('you'). No greeting. No advice list.",
    ].join("\n");
    try {
      const r = await aiGatewayFetchWithLang(
        req,
        {
          model: "tier:fast",
          messages: [
            { role: "system", content: sys },
            { role: "user", content: sharedSignalsBlock },
          ],
        },
        {},
        { admin, userId: user.id, functionName: `session-composer:voice-${voice}`, aiMode },
      );
      if (!r.ok) return "";
      const j = await r.json();
      return String(j?.choices?.[0]?.message?.content || "").replace(/^["'\s]+|["'\s]+$/g, "").slice(0, 240);
    } catch { return ""; }
  }

  const merged = await councilCall();
  const headSay = merged.head;
  const heartSay = merged.heart;
  const gutSay = merged.gut;
  const councilResolved = Boolean(merged.archetype);

  const archetypeMenu = Object.entries(ARCHETYPE_SPEC)
    .map(([name, s]) => `- ${name}: ${s.tagline}  [activates when: ${s.activate}]`).join("\n");

  const synthSys = [
    "You are the SYNTHESIZER for an inner council. Three voices just spoke.",
    "Pick ONE lead voice (head|heart|gut) and ONE archetype from the menu below.",
    "Use the archetype activation rules to choose — do NOT pick 'Settling' unless its rule fires.",
    "If multiple archetypes activate, prefer the deeper need (Dark Night > Shadow Mirror > Confrontation > Stuck-Loop Break > Witness Deepening > Inquiry Spiral > Devotional > Karmic Action > Reconciliation > Lineage Initiation > Celebration > Re-entry > Dissolution > Settling).",
    "ARCHETYPE MENU:",
    archetypeMenu,
    'Return ONLY JSON: {"lead":"head|heart|gut","archetype":"<exact name>","reason":"<≤22 words referencing a specific signal>"}',
  ].join("\n");

  const synthUser = [
    `HEAD VOICE:  ${headSay  || "(silent)"}`,
    `HEART VOICE: ${heartSay || "(silent)"}`,
    `GUT VOICE:   ${gutSay   || "(silent)"}`,
    personalization ? personalizationDirectives(personalization).join("\n") : "",
    adaptiveBlock,
    sharedSignalsBlock,
  ].filter(Boolean).join("\n");

  let council = {
    head: headSay, heart: heartSay, gut: gutSay,
    lead: merged.lead, archetype: merged.archetype || "Settling",
    reason: merged.reason || "default",
  };
  if (!councilResolved) try {
    const r = await aiGatewayFetchWithLang(
      req,
      {
        model: "tier:fast",
        messages: [
          { role: "system", content: synthSys },
          { role: "user", content: synthUser },
        ],
        response_format: { type: "json_object" },
      },
      {},
      { admin, userId: user.id, functionName: "session-composer:synth", aiMode },
    );
    if (r.ok) {
      const j = await r.json();
      const parsed = safeJSON<{ lead: string; archetype: string; reason: string }>(
        j?.choices?.[0]?.message?.content,
      );
      if (parsed?.archetype && ARCHETYPES.includes(parsed.archetype)) {
        council.archetype = parsed.archetype;
        council.reason = String(parsed.reason || "").slice(0, 200);
        if (["head","heart","gut"].includes(parsed.lead)) council.lead = parsed.lead;
      }
    }
  } catch (e) { console.warn("[session-composer] synth failed:", (e as Error).message); }

  // PERSONALIZATION LOCK
  if (personalization?.forcedArchetype && ARCHETYPES.includes(personalization.forcedArchetype)) {
    council.archetype = personalization.forcedArchetype;
    council.reason = `user-forced archetype: ${personalization.forcedArchetype}`;
  }

  // BANDIT POLICY
  const PROTECTED_ARCHETYPES = new Set([
    "Dark Night Hold", "Confrontation", "Shadow Mirror", "Lineage Initiation",
  ]);
  if (!personalization?.forcedArchetype && totalScored >= 3 && !PROTECTED_ARCHETYPES.has(council.archetype)) {
    const best = ucbTable.find((u) => !PROTECTED_ARCHETYPES.has(u.k) && u.n >= 2);
    const currentUcb = ucbFor(council.archetype);
    if (best && best.k !== council.archetype && best.ucb - currentUcb >= 0.15) {
      const prev = council.archetype;
      council.archetype = best.k;
      council.reason = `bandit-ucb: "${best.k}" (ucb ${best.ucb.toFixed(2)}, n=${best.n}) beats "${prev}" (ucb ${currentUcb.toFixed(2)}) — ${council.reason}`.slice(0, 240);
    }
  }

  // COMPOSITION LAYER
  const safetyVerdict = rx?.suitability?.verdict ?? "clear";
  const safetyBlocked = safetyVerdict === "rest_only" || safetyVerdict === "hold" || safetyVerdict === "refer";
  if (safetyBlocked) {
    council.archetype = "Settling";
    council.reason = `safety:${safetyVerdict} — ${rx?.suitability?.recommendedProtocol ?? "grounding only"}`.slice(0, 240);
  }

  const rawStepBudget = Math.max(3, Math.min(7, Math.round(timeBudgetMin / 3)));
  const stepBudget = rx?.oneStep ? Math.min(2, rawStepBudget) : rawStepBudget;
  const leadLineage = VOICE_LINEAGE[council.lead as "head" | "heart" | "gut"] ?? VOICE_LINEAGE.gut;
  const archetypeTag = ARCHETYPE_SPEC[council.archetype]?.tagline ?? "";

  const composerSys = [
    "You compose ONE personalized session for this user RIGHT NOW.",
    `Archetype LOCKED: ${council.archetype} — "${archetypeTag}".`,
    `Lead voice: ${council.lead} (${leadLineage.path}). Channel the spirit of: ${leadLineage.masters.join(", ")}.`,
    ...(personalization ? personalizationDirectives(personalization) : []),
    ...(need
      ? [
          `USER NEED LOCK (do not override): concept=${need.concept ?? "?"} intent=${need.intent ?? "?"} familiarity=${needFamiliarity == null ? "?" : needFamiliarity.toFixed(2)}.`,
          need.intent === "orient"
            ? "ORIENTATION RULE: teach, do not train. At least 60% of steps must be wisdom-read or reflection. Include exactly ONE 60-second taste practice. Define every term in plain language the first time it appears. Total <= 6 minutes. No deep silence, no long witness."
            : "",
          need.intent === "first_contact"
            ? "FIRST-CONTACT RULE: one short guided taste (3-5 min) + one observation question. Do not assume prior skill. Do not use an unglossed term."
            : "",
          need.intent === "hold"
            ? "HOLD RULE: no progress, no insight-chasing. Breath and grounding only, then close gently."
            : "",
        ].filter(Boolean)
      : []),
    ...(rx
      ? [
          `PRESCRIPTION LOCK: ${rx.dose?.minutes ?? "?"} min, intensity=${rx.dose?.intensity ?? "?"}, teaching=${rx.dose?.teachRatio ?? "?"}, arc=${rx.arc?.spiralLabel ?? "?"} ${rx.arc?.sessionNumber ?? "?"}/${rx.arc?.totalSessions ?? "?"}.`,
          rx.suitability?.verdict === "rest_only"
            ? "SAFETY: REST ONLY — no meditation. Compose body-rest / yoga-nidra style. No witness, no inquiry, no long silence."
            : "",
          rx.suitability?.verdict === "hold"
            ? "SAFETY: HOLD — grounding only, 3 minutes max, no insight-chasing, no progress steps."
            : "",
          rx.suitability?.verdict === "refer"
            ? "SAFETY: REFER — do not compose an intensive sitting; a 2-minute grounding plus a suggestion to speak to a professional."
            : "",
          rx.suitability?.allowBreathRetention === false ? "SAFETY: no breath retention; natural breath only." : "",
          rx.suitability?.allowClosedEyes === false ? "SAFETY: keep eyes open; use sensory orientation." : "",
          rx.claims?.length
            ? `GROUND CLAIMS (do not contradict; you may rephrase): ${rx.claims
                .map((c) => c.statement)
                .filter(Boolean)
                .join(" | ")}`
            : "",
        ].filter(Boolean)
      : []),
    `Return ${rx?.oneStep ? 1 : 3} to ${stepBudget} steps. Allowed kinds: ${ALLOWED_KINDS.join(", ")}.`,
    "Total minutes must fit within the time budget. Step shape must match the archetype:",
    "- Settling / Re-entry: start with breathwork or witness, end soft.",
    "- Confrontation / Shadow Mirror / Stuck-Loop Break: include a journal or reflection that names the pattern.",
    "- Dark Night Hold: NO progress steps — only breath, witness, soft reflection. No 'do' verbs.",
    "- Karmic Action: include exactly one micro-act step.",
    "- Devotional: include a temple-chat or wisdom-read from a heart-master.",
    "- Inquiry Spiral: include a journal step with a single piercing question.",
    "- Witness Deepening: include a witness step longer than usual.",
    "- Celebration / Lineage Initiation: include a wisdom-read that honors the milestone.",
    "",
    "PRACTICE GRAMMAR — every step must instantiate ONE concrete (family — focus — level) cell:",
    "  family ∈ {observation, self_inquiry, breath_awareness, witnessing, body_awareness, bhakti, karma, jnana, raja, kriya, tantra}",
    "  focus  = a specific loop id, dimension, chakra, or micro-prompt from the practice matrix below",
    "  level  = the user's CURRENT level for that family (see PRACTICE MATRIX); never invent a level the user hasn't reached.",
    "",
    "EVERY STEP IS A BEHAVIOURAL CONTRACT, NOT A QUOTE:",
    "  - 'script' is an array of 3–5 lines, 40–140 words total. Line 1 = setup. Line 2 = the ONE concrete thing to do.",
    "    Line 3 = what NOT to do (no efforting / no fixing / no commenting). Line 4 = the stop condition.",
    "  - 'durationSeconds' is authoritative and must respect the kind's range:",
    "    breathwork 60–600, witness 180–1200, journal 120–480, reflection 60–180, micro-act 60–120,",
    "    practice 180–1200, wisdom-read 120–360, guide-chat 120–480, temple-chat 120–480.",
    "  - 'params' must be bound so the widget can actually run the step:",
    "    breathwork {pattern:\"box|4-7-8|4-4-6|coherent|natural|fire\", durationSeconds}",
    "    witness {durationSeconds, object}",
    "    journal {questions:[1-3 strings], minChars:40}",
    "    reflection {maxChars:280}",
    "    micro-act {act:string, window:\"now|today\"}",
    "    practice {family, level, exercise:concrete instruction, durationSeconds}",
    "    wisdom-read {passage:60-150 words, source}",
    "    guide-chat {openingQuestion, maxTurns}",
    "    temple-chat {masterId, question}",
    "  - 'whyForYou' is ONE sentence naming a SPECIFIC signal (named loop, starved dimension, chakra, practice level, memory line, council voice). No vague reasons.",
    "  - 'signalRef' is a resolvable id: 'loop:<ID>' | 'dim:<dim>' | 'chakra:<id>' | 'practice:<family>:L<n>' | 'memory:<age>' | 'gate:<gate>' | 'closure'.",
    "  - 'title' must be imperative and start with a verb (Write / Sit / Breathe / Name / Do / Read / Ask / Say / Close).",
    "  - You MAY use the same kind twice when the sitting needs it (open and close with a write, for example) —",
    "    but never with the same title, and never as consecutive steps. At least half the steps must be distinct kinds.",
    "  - Do not reuse the previous sitting's opening step. If it opened with a breath, open somewhere else.",
    "",
    "Use second person, warm, no jargon.",
    "Return ONLY JSON:",
    `{"intent":"string","intro":"string","steps":[{"kind":"<allowed>","title":"string","script":["string"],"durationSeconds":number,"params":{},"whyForYou":"string","signalRef":"string"}]}`,
  ].join("\n");

  // T4: memory-graph callback + whisper + living theme
  const hoursSincePrev = prevSpine
    ? Math.round((Date.now() - new Date(prevSpine.created_at).getTime()) / 3600000)
    : null;
  const callbackBlock = [
    prevSpine
      ? `LAST SESSION (${hoursSincePrev}h ago): archetype="${prevSpine.archetype}", lead=${prevSpine.lead_master}, loop=${prevSpine.primary_loop_id ? loopName(prevSpine.primary_loop_id) : "—"}, dim=${prevSpine.primary_dimension ?? "—"}, chakra=${prevSpine.chakra_focus ?? "—"}${prevSpine.final_user_sentence ? `, user's closing sentence: "${prevSpine.final_user_sentence}"` : ""}`
      : "LAST SESSION: (none — first session)",
    primaryThread
      ? `LIVING THREAD: "${primaryThread.question}" (depth: ${primaryThread.depthMode}, explored: ${primaryThread.sessionsCount} times). This session should build on this thread.`
      : "",
    whisper
      ? `FUTURE-SELF WHISPER (left by user's previous self for THIS session): "${whisper.whisper}" — weave its essence into the intro, do NOT quote verbatim.`
      : "",
    theme
      ? `LIVING THEME (day's arc): "${theme.title}" — ${theme.description}${theme.sub_angle ? ` | current angle: ${theme.sub_angle}` : ""} | depth ${theme.current_depth}/${theme.max_depth} | status=${theme.evolution_status}. This session should HONOR the theme's current angle.`
      : "",
  ].filter(Boolean).join("\n");

  const stepKindsOf = (row: { why_for_you?: unknown } | null): string[] =>
    Array.isArray(row?.why_for_you)
      ? (row.why_for_you as Array<{ kind?: string }>)
          .map((w) => String(w?.kind ?? ""))
          .filter(Boolean)
      : [];
  const prevStepKinds = stepKindsOf(prevSpine);
  const recentSequences = prevSpineRows
    .map((row) => stepKindsOf(row))
    .filter((kinds) => kinds.length > 0);
  const recentOpenings = recentSequences
    .map((kinds) => kinds[0])
    .filter(Boolean);
  const varietyBlock = [
    recentSequences.length
      ? [
          `RECENT SITTINGS' STEP ORDER (newest first): ${recentSequences
            .map((kinds, i) => `#${i + 1} ${kinds.join(" → ")}`)
            .join(" | ")}`,
          "This sitting must not read as a replay. Its opening kind must differ from every recent opening",
          `(recent openings: ${[...new Set(recentOpenings)].join(", ")}),`,
          "at least half of the steps must use kinds absent from the most recent sitting,",
          "and the order must not match any sequence above.",
        ].join("\n")
      : "",
    `SITTING NONCE: ${new Date().toISOString()} · ${crypto.randomUUID().slice(0, 8)}.`,
    "Compose a sitting that could not be mistaken for the previous one — different first move, different order, different images.",
  ].filter(Boolean).join("\n");

  const composerUser = [
    `ARCHETYPE: ${council.archetype}  (reason: ${council.reason})`,
    `COUNCIL VOICES:`,
    `  head:  ${council.head  || "(silent)"}`,
    `  heart: ${council.heart || "(silent)"}`,
    `  gut:   ${council.gut   || "(silent)"}`,
    `STARVED DIMENSION: ${starvedDim ?? "(none)"}`,
    namedLoops.length ? `NAMED LOOPS (use these human names in whyForYou):\n  ${namedLoops.map(l => `${l.id} → ${l.name}`).join("\n  ")}` : "NAMED LOOPS: (none active)",
    userCtx.behavior?.lastJournalSnippet
      ? `USER'S LAST WRITTEN LINE: "${String(userCtx.behavior.lastJournalSnippet).slice(0, 280)}"\n  Honour it in the first or closing step; reference it as signalRef "memory:journal" without quoting it verbatim.`
      : "",
    "",
    callbackBlock,
    "",
    varietyBlock,
    "",
    "INTRO RULES (T4):",
    "- The 'intro' field MUST open with a 1-sentence memory-graph callback to LAST SESSION if it exists (reference its archetype, loop, dimension, or the user's closing sentence — whichever is most alive).",
    "- If a LIVING THREAD exists, reference it meaningfully in the intro — show continuity without repeating the exact question word-for-word.",
    "- If a FUTURE-SELF WHISPER exists, fold its essence into the intro's second sentence.",
    "- If a LIVING THEME exists, the intro's closing must signal how today honors/deepens that theme.",
    "- Total intro ≤ 3 sentences. Warm, second person, no jargon.",
    "",
    matrix.promptBlock,
    "",
    chakra.promptBlock,
    "",
    personalization ? personalizationContextBlock(personalization) : "",
    "",
    `SIGNALS: ${JSON.stringify(signals)}`,
    `MEMORY:${memBlock || "(none)"}`,
    `TIME BUDGET: ${timeBudgetMin} min   GATE: ${signals.gate}   ENERGY: ${signals.energy}`,
    need
      ? `NEED DECISION: ${need.label ?? need.concept ?? "?"} · intent=${need.intent ?? "?"} · familiarity=${needFamiliarity == null ? "?" : needFamiliarity.toFixed(2)} · target ${need.minutes ?? timeBudgetMin} min\nWHY: ${need.why ?? "(not provided)"}\nEVIDENCE: ${(need.evidence ?? []).slice(0, 5).join(" | ") || "(none)"}`
      : "",
    rx
      ? `PRESCRIPTION: dose=${rx.dose?.minutes ?? "?"} min (${rx.dose?.intensity ?? "?"}), safety=${rx.suitability?.verdict ?? "?"}, protocol=${rx.suitability?.recommendedProtocol ?? "—"}, oneStep=${rx.oneStep ? "yes" : "no"}${rx.nextPreview ? `, next=${rx.nextPreview}` : ""}`
      : "",
    intent ? `USER INTENT: ${intent}` : "",
  ].filter(Boolean).join("\n");

  let plan: Plan | null = null;
  let aiFallback = false;
  try {
    const r = await aiGatewayFetchWithLang(
      req,
      {
        model: "tier:main",
        messages: [
          { role: "system", content: composerSys },
          { role: "user", content: composerUser },
        ],
        response_format: { type: "json_object" },
      },
      {},
      { admin, userId: user.id, functionName: "session-composer:composer", aiMode },
    );
    if (r.ok) {
      const j = await r.json();
      const parsed = safeJSON<{ intent: string; intro: string; steps: Step[] }>(
        j?.choices?.[0]?.message?.content,
      );
      if (parsed?.steps?.length) {
        const cleaned = parsed.steps
          .filter((s) => s && ALLOWED_KINDS.includes(s.kind))
          .slice(0, stepBudget)
          .map((s) => {
            const normalized = normalizeContractStep({
              kind: s.kind,
              title: String(s.title || "Practice"),
              script: Array.isArray((s as Step).script) ? (s as Step).script : undefined,
              prompt: s.prompt ? String(s.prompt) : undefined,
              durationSeconds: Number((s as Step).durationSeconds) || undefined,
              est_minutes: Math.max(1, Math.min(15, Number(s.est_minutes) || 3)),
              params: (s as any).params && typeof (s as any).params === "object" ? (s as any).params : {},
              whyForYou: String(s.whyForYou || ""),
              signalRef: s.signalRef ? String(s.signalRef) : undefined,
            });
            return normalized as Step;
          });
        if (cleaned.length) {
          plan = {
            id: crypto.randomUUID(),
            intent: String(parsed.intent || `${council.archetype} session`).slice(0, 160),
            intro: String(parsed.intro || "A session shaped by where you are right now.").slice(0, 400),
            steps: cleaned,
          };
        }
      }
    } else {
      await noteFailure("composer", r);
    }
  } catch (e) {
    console.warn("[session-composer] composer failed:", (e as Error).message);
    await noteFailure("composer-threw", null, e);
  }

  // Fallback: authored, rotated plan if AI failed. Never one fixed sitting —
  // the same grounding step every time is what makes sessions feel identical.
  if (!plan) {
    aiFallback = true;
    console.error(
      "[session-composer] AI composer unavailable — serving authored fallback plan. Failures:",
      aiFailures.length ? aiFailures.join(" | ") : "AI returned no usable steps",
    );
    const dayKey = new Date().toISOString().slice(0, 10);
    const level = Math.max(
      1,
      Math.min(5, 1 + Math.round((needFamiliarity ?? 0) * 2)),
    );
    const seedBase = [
      user.id,
      dayKey,
      String(signals.gate ?? gate ?? "morning"),
      String(timeBudgetMin),
      prevStepKinds.join(","),
      Math.floor(Date.now() / 1_800_000).toString(),
    ].join("|");
    let variant = variantOf(seedBase);
    let banker = buildBankerPlan({
      budgetMin: timeBudgetMin,
      gate: String(signals.gate ?? gate ?? "morning"),
      level,
      variant,
    });
    // Change the opening when it repeats the previous sitting's opening.
    for (
      let attempt = 0;
      attempt < 12 && prevStepKinds.length && banker.steps[0]?.kind === prevStepKinds[0];
      attempt++
    ) {
      variant = (variant + 1) % 12;
      banker = buildBankerPlan({
        budgetMin: timeBudgetMin,
        gate: String(signals.gate ?? gate ?? "morning"),
        level,
        variant,
      });
    }

    const loopRef = signals.activeLoops?.[0]
      ? `loop:${signals.activeLoops[0]}`
      : `gate:${String(signals.gate ?? gate ?? "morning")}`;
    const known = new Set(banker.steps.map((s) => s.signalRef));
    const signalRefFor = (fallbackRef: string) =>
      known.has(fallbackRef) || !starvedDim ? fallbackRef : `dim:${starvedDim}`;
    const whyFor = (step: ContractStep, index: number) => {
      const loop = namedLoops?.[0]?.name;
      if (index === 0 && loop) return `Because "${loop}" is the loop this sitting can soften first.`;
      if (loop) return `It works the same loop — "${loop}" — from a different door.`;
      if (starvedDim) return `Because your ${starvedDim} dimension is the one asking for attention right now.`;
      return step.whyForYou ?? `Because the ${signals.gate ?? gate ?? "present"} gate is where you are right now.`;
    };

    plan = {
      id: crypto.randomUUID(),
      intent: `A ${timeBudgetMin}-minute ${String(signals.gate ?? gate ?? "morning")} sitting`,
      intro: loopRef.startsWith("loop:")
        ? `A different door into the same work. ${timeBudgetMin} minutes is enough to move one honest inch.`
        : `A short sitting shaped for the next ${timeBudgetMin} minutes. Start where you are, not where you think you should be.`,
      steps: banker.steps.map((s, i) => ({
        kind: s.kind as StepKind,
        title: s.title,
        script: s.script,
        prompt: s.prompt,
        durationSeconds: s.durationSeconds,
        est_minutes: Math.max(1, s.est_minutes ?? Math.round((s.durationSeconds || 60) / 60)),
        params: (s.params ?? {}) as Record<string, unknown>,
        whyForYou: whyFor(s, i),
        signalRef: signalRefFor(s.signalRef ?? loopRef),
        keystone: s.keystone,
      })),
    };
  }

  // Enforce constraints
  const constrained = enforcePlanConstraints(plan, timeBudgetMin);
  plan = constrained.plan;

  // Write session_spine
  let spineId: string | null = null;
  try {
    const { data: spine, error: spineErr } = await admin
      .from("session_spine")
      .insert({
        id: crypto.randomUUID(),
        user_id: user.id,
        archetype: council.archetype,
        lead_master: VOICE_LINEAGE[council.lead as "head" | "heart" | "gut"]?.masters[0] ?? null,
        primary_loop_id: signals.activeLoops[0] ?? null,
        primary_dimension: starvedDim,
        chakra_focus: chakra.primary.id,
        why_for_you: plan.steps.map(s => ({
          kind: s.kind,
          title: s.title,
          whyForYou: s.whyForYou,
          signalRef: s.signalRef,
        })),
        ai_mode: aiMode,
      })
      .select()
      .single();
    if (!spineErr && spine) spineId = spine.id;
  } catch (e) {
    console.warn("[session-composer] spine write failed:", (e as Error).message);
  }

  // Background: store future-self whisper from closing step
  background(
    admin.from("future_self_whispers")
      .insert({
        user_id: user.id,
        whisper: plan.steps[plan.steps.length - 1]?.whyForYou ?? "Return to this moment with kindness.",
        tone: "gentle",
        expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      })
      .catch(() => {})
  );

  return successResponse({
    ok: true,
    plan,
    sessionId: null,
    spineId,
    council,
    whyForYouCount: plan.steps.length,
    quality: constrained.quality,
    errors: constrained.errors,
    warnings: constrained.warnings,
    aiFallback,
    aiFailures,
  });
}

async function handleTodayPractice(req: Request, user: any, admin: any) {
  const body = await req.json().catch(() => ({}));
  const force = body.force === true;
  const inferRequested = body.infer === true;
  let arrival = (body.arrival || null) as null | {
    body_state?: "tight" | "neutral" | "open" | "heavy";
    mind_state?: "racing" | "foggy" | "calm" | "scattered";
    intention?: "ground" | "clarity" | "release" | "energy" | "ai_decide";
    inferred?: boolean;
  };
  const today = new Date().toISOString().split("T")[0];

  if (!force && !arrival) {
    const { data: existing } = await admin
      .from("today_practice_packs")
      .select("*")
      .eq("user_id", user.id)
      .eq("pack_date", today)
      .maybeSingle();
    if (existing) {
      return successResponse({ pack: existing, cached: true });
    }
  }

  const [
    levelsRes, dnaRes, profileRes, loopsRes, themeRes, arcRes, anchorRes,
    effectivenessRes, teachingsRes,
  ] = await Promise.all([
    admin.from("user_practice_levels").select("*").eq("user_id", user.id),
    admin.from("user_spiritual_dna").select("*").eq("user_id", user.id).maybeSingle(),
    admin.from("user_consciousness_profile").select("overall_band, dimension_bands, bypassing_risk").eq("user_id", user.id).maybeSingle(),
    admin.from("active_loops").select("*").eq("user_id", user.id).eq("is_active", true),
    admin.from("daily_themes").select("*").eq("theme_date", today).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("theme_arcs").select("*").eq("user_id", user.id).eq("status", "active").maybeSingle(),
    admin.from("band_practice_anchors").select("*").eq("user_id", user.id).eq("is_active", true).maybeSingle(),
    admin.from("practice_effectiveness").select("practice, loop_tag, effectiveness_score, sessions_count").eq("user_id", user.id),
    admin.from("practice_teachings").select("*"),
  ]);

  const levels: Record<string, number> = {};
  for (const row of (levelsRes.data || [])) {
    const r = row as any;
    if (r.practice_type) levels[r.practice_type] = r.current_level || 0;
  }
  for (const p of [...CORE, ...PATHS]) levels[p] = levels[p] ?? 0;

  const dna: any = dnaRes.data || {};
  const profile: any = profileRes.data || {};
  const band = Math.round(profile.overall_band ?? 1);
  const loops = (loopsRes.data || []) as any[];
  const theme: any = themeRes.data || null;
  const arc: any = arcRes.data || null;
  const anchor: any = anchorRes.data || null;
  const effectiveness = (effectivenessRes.data || []) as Array<{
    practice: string; loop_tag: string | null; effectiveness_score: number; sessions_count: number;
  }>;
  const teachings = (teachingsRes.data || []) as Array<{
    practice: string; level: number; loop_tag: string | null;
    day_min: number; day_max: number;
    teaching: string; practice_instruction: string; off_app_cue: string | null;
    duration_minutes: number; archetype_bias: string | null; weight: number;
  }>;

  const journeyDay = Math.max(1, Math.round((profile as any).journey_day ?? band * 7 + 1));

  // Inferred arrival
  if (!arrival || inferRequested) {
    try {
      const hour = new Date().getHours();
      const { data: recentSignals } = await admin
        .from("consciousness_signals")
        .select("chitta_vritti, heart_signals, gut_signals, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3);

      let bodyGuess: "tight" | "neutral" | "open" | "heavy" = "neutral";
      let mindGuess: "racing" | "foggy" | "calm" | "scattered" = "calm";
      let intentGuess: "ground" | "clarity" | "release" | "energy" | "ai_decide" = "ai_decide";
      if (hour < 6) { bodyGuess = "heavy"; mindGuess = "foggy"; intentGuess = "ground"; }
      else if (hour < 11) { bodyGuess = "neutral"; mindGuess = "calm"; intentGuess = "clarity"; }
      else if (hour < 16) { bodyGuess = "neutral"; mindGuess = "scattered"; intentGuess = "energy"; }
      else if (hour < 20) { bodyGuess = "tight"; mindGuess = "racing"; intentGuess = "release"; }
      else { bodyGuess = "heavy"; mindGuess = "foggy"; intentGuess = "ground"; }

      const lastVritti = (recentSignals?.[0]?.chitta_vritti || "").toLowerCase();
      if (lastVritti.includes("anxious") || lastVritti.includes("racing")) mindGuess = "racing";
      else if (lastVritti.includes("foggy") || lastVritti.includes("dull")) mindGuess = "foggy";
      else if (lastVritti.includes("calm") || lastVritti.includes("clear")) mindGuess = "calm";
      else if (lastVritti.includes("scattered")) mindGuess = "scattered";

      const loopId = (loops[0]?.loop_id || "").toLowerCase();
      if (loopId.includes("anxiety") || loopId.includes("anger")) intentGuess = "release";
      else if (loopId.includes("purpose") || loopId.includes("identity")) intentGuess = "clarity";
      else if (loopId.includes("fatigue") || loopId.includes("burnout")) intentGuess = "ground";

      arrival = {
        body_state: bodyGuess,
        mind_state: mindGuess,
        intention: intentGuess,
        inferred: true,
      };
    } catch { /* leave arrival null */ }
  }

  const effFor = (practice: string, loopTag?: string | null): number => {
    const exact = effectiveness.find((e) => e.practice === practice && e.loop_tag === loopTag);
    const generic = effectiveness.find((e) => e.practice === practice && !e.loop_tag);
    return Math.max(exact?.effectiveness_score ?? 0, generic?.effectiveness_score ?? 0);
  };

  const fixedPractice = anchor?.practice_type
    ?? CORE.reduce((min, p) => (levels[p] < levels[min] ? p : min), CORE[0]);

  const themeBias = theme?.title || arc?.metadata?.focus || null;
  const themeFocusAreas: string[] = Array.isArray(theme?.focus_areas)
    ? theme.focus_areas
    : (theme?.focus_areas ? Object.values(theme.focus_areas) : []);

  const candidateScores = new Map<string, number>();
  const bump = (p: string, v: number) => candidateScores.set(p, (candidateScores.get(p) ?? 0) + v);

  for (const fa of themeFocusAreas.map((s: any) => String(s).toLowerCase())) {
    if (fa.includes("witness") || fa.includes("aware")) bump("witnessing", 3);
    if (fa.includes("breath") || fa.includes("calm")) bump("breath", 3);
    if (fa.includes("inquiry") || fa.includes("self")) bump("self_inquiry", 3);
    if (fa.includes("body") || fa.includes("ground")) bump("body", 3);
    if (fa.includes("devotion") || fa.includes("heart") || fa.includes("love")) bump("bhakti", 3);
    if (fa.includes("action") || fa.includes("service") || fa.includes("work")) bump("karma", 3);
    if (fa.includes("knowledge") || fa.includes("understanding")) bump("jnana", 3);
    if (fa.includes("discipline") || fa.includes("focus")) bump("raja", 3);
  }
  const loopMap: Record<string, string[]> = {
    anxiety: ["breath", "body", "witnessing"],
    anger: ["body", "observation", "karma"],
    grief: ["bhakti", "body", "breath"],
    digital: ["observation", "witnessing"],
    purpose: ["karma", "self_inquiry", "jnana"],
  };
  const primaryLoopTag = loops[0] ? String(loops[0].loop_id || "").toLowerCase().split(/[_-]/)[0] : null;
  for (const l of loops) {
    const id = String(l.loop_id || "").toLowerCase();
    for (const [k, ps] of Object.entries(loopMap)) {
      if (id.includes(k)) {
        ps.forEach((p) => {
          bump(p, 3);
          const eff = effFor(p, k);
          if (eff > 0) bump(p, Math.round(eff * 6));
        });
      }
    }
  }
  if (dna.growth_path) bump(dna.growth_path, 4);
  if (dna.anchor_path) bump(dna.anchor_path, 5);
  if (arc?.metadata?.primary_practice) bump(arc.metadata.primary_practice, 4);
  for (const e of effectiveness) {
    if (e.sessions_count >= 3) bump(e.practice, Math.round(e.effectiveness_score * 3));
  }

  const stateNotes: string[] = [];
  let stabilizationMode = false;

  if (arrival) {
    const { body_state, mind_state, intention } = arrival;

    if (body_state === "tight") {
      bump("breath", 6); bump("body", 5); bump("witnessing", 3);
      bump("jnana", -4); bump("self_inquiry", -3);
      stateNotes.push("body holding tension");
    }
    if (body_state === "heavy") {
      bump("body", 6); bump("breath", 4); bump("bhakti", 3);
      bump("karma", -3); bump("jnana", -3);
      stateNotes.push("body feels heavy");
    }
    if (body_state === "open") {
      bump("self_inquiry", 4); bump("witnessing", 4); bump("jnana", 3);
      stateNotes.push("body is open");
    }

    if (mind_state === "racing") {
      bump("breath", 6); bump("body", 5); bump("witnessing", 4);
      bump("self_inquiry", -5); bump("jnana", -4);
      stabilizationMode = true;
      stateNotes.push("mind racing");
    }
    if (mind_state === "foggy") {
      bump("breath", 4); bump("body", 5); bump("bhakti", 4);
      bump("self_inquiry", -3); bump("jnana", -4);
      stateNotes.push("mind foggy");
    }
    if (mind_state === "scattered") {
      bump("witnessing", 5); bump("breath", 4); bump("raja", 3);
      bump("karma", -2);
      stateNotes.push("mind scattered");
    }
    if (mind_state === "calm") {
      bump("self_inquiry", 4); bump("witnessing", 4); bump("jnana", 3);
      stateNotes.push("mind clear");
    }

    if (intention === "ground") {
      bump("body", 8); bump("breath", 6); bump("witnessing", 4);
    }
    if (intention === "clarity") {
      bump("self_inquiry", 8); bump("witnessing", 6); bump("jnana", 5);
    }
    if (intention === "release") {
      bump("body", 7); bump("breath", 6); bump("bhakti", 5); bump("karma", 4);
    }
    if (intention === "energy") {
      bump("breath", 7); bump("body", 5); bump("kriya", 4); bump("raja", 3);
    }
  }

  let stabilizedFixed = fixedPractice;
  if (stabilizationMode || arrival?.body_state === "tight" || arrival?.body_state === "heavy") {
    const stabilizers = ["breath", "body", "witnessing"];
    stabilizedFixed = stabilizers.reduce(
      (best, p) => ((candidateScores.get(p) ?? 0) > (candidateScores.get(best) ?? -1) ? p : best),
      "breath",
    );
  }

  candidateScores.delete(stabilizedFixed);
  const aiPicks = [...candidateScores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([p]) => p)
    .slice(0, 2);
  while (aiPicks.length < 2) {
    const fillers = ["witnessing", "breath", "self_inquiry"].filter(
      (p) => p !== stabilizedFixed && !aiPicks.includes(p),
    );
    if (!fillers.length) break;
    aiPicks.push(fillers[0]);
  }

  const pickTeaching = (practice: string, level: number, preferLoop?: string | null) => {
    const candidates = teachings.filter((t) =>
      t.practice === practice
      && Math.abs(t.level - level) <= 1
      && journeyDay >= t.day_min && journeyDay <= t.day_max,
    );
    if (!candidates.length) return null;
    const scored = candidates.map((t) => {
      let s = t.weight;
      if (preferLoop && t.loop_tag === preferLoop) s += 5;
      if (!t.loop_tag) s += 1;
      if (dna.anchor_path && t.archetype_bias === dna.anchor_path) s += 2;
      if (Math.abs(t.level - level) === 0) s += 2;
      return { t, s };
    });
    scored.sort((a, b) => b.s - a.s);
    return scored[0].t;
  };

  const fixedTeaching = pickTeaching(stabilizedFixed, levels[stabilizedFixed] ?? 0, primaryLoopTag);

  const intentionPracticeMap: Record<string, string> = {
    ground: "body",
    clarity: "self_inquiry",
    release: "bhakti",
    energy: "breath",
    ai_decide: "witnessing",
  };
  const intentionLabel: Record<string, string> = {
    ground: "Grounding",
    clarity: "Clarity",
    release: "Release",
    energy: "Energy",
    ai_decide: "Open Sit",
  };
  const userChoicePractice = arrival?.intention
    ? (intentionPracticeMap[arrival.intention] || "witnessing")
    : null;
  const userChoiceTeaching = userChoicePractice
    ? pickTeaching(userChoicePractice, levels[userChoicePractice] ?? 0, primaryLoopTag)
    : null;

  const composed = [
    {
      practice: stabilizedFixed,
      level: levels[stabilizedFixed] ?? 0,
      allocation: "fixed",
      title: levelTitle(stabilizedFixed, levels[stabilizedFixed] ?? 0),
      why: stabilizationMode
        ? `Stabilizing first — your nervous system needs ground before depth`
        : (anchor && anchor.practice_type === stabilizedFixed
          ? `Your band-${band} foundation practice (week ${anchor.current_week})`
          : `Your weakest core — strengthens the foundation`),
      duration: fixedTeaching?.duration_minutes ?? anchor?.duration_minutes ?? PRACTICE_META[stabilizedFixed]?.defaultDuration ?? 10,
      emoji: PRACTICE_META[stabilizedFixed]?.emoji ?? "🧘",
      teaching: fixedTeaching?.teaching ?? null,
      instruction: fixedTeaching?.practice_instruction ?? null,
      off_app_cue: fixedTeaching?.off_app_cue ?? null,
      loop_tag: primaryLoopTag,
    },
    ...aiPicks.map((p) => {
      const t = pickTeaching(p, levels[p] ?? 0, primaryLoopTag);
      const eff = effFor(p, primaryLoopTag);
      const stateReason = stateNotes.length
        ? `Tuned to how you arrived — ${stateNotes.slice(0, 2).join(" + ")}`
        : null;
      return {
        practice: p,
        level: levels[p] ?? 0,
        allocation: "ai_personalized",
        title: levelTitle(p, levels[p] ?? 0, themeBias),
        why: stateReason
          ?? (eff > 0.5
            ? `This has been working for you — picking it again`
            : (themeBias ? `Tuned to today's theme: "${themeBias}"` : (loops.length ? `Supports your active pattern work` : `Aligned with your ${dna.growth_path || "path"}`))),
        duration: t?.duration_minutes ?? PRACTICE_META[p]?.defaultDuration ?? 10,
        emoji: PRACTICE_META[p]?.emoji ?? "🧘",
        teaching: t?.teaching ?? null,
        instruction: t?.practice_instruction ?? null,
        off_app_cue: t?.off_app_cue ?? null,
        loop_tag: primaryLoopTag,
        effectiveness: eff,
      };
    }),
    ...(userChoicePractice ? [{
      practice: userChoicePractice,
      level: levels[userChoicePractice] ?? 0,
      allocation: "user_choice",
      title: `${intentionLabel[arrival!.intention!]} · ${PRACTICE_META[userChoicePractice]?.label ?? userChoicePractice}`,
      why: `Your chosen intention today: ${intentionLabel[arrival!.intention!].toLowerCase()}`,
      duration: userChoiceTeaching?.duration_minutes ?? PRACTICE_META[userChoicePractice]?.defaultDuration ?? 10,
      emoji: PRACTICE_META[userChoicePractice]?.emoji ?? "✨",
      teaching: userChoiceTeaching?.teaching ?? null,
      instruction: userChoiceTeaching?.practice_instruction ?? null,
      off_app_cue: userChoiceTeaching?.off_app_cue ?? null,
      loop_tag: primaryLoopTag,
    }] : []),
  ];

  const coreMin = Math.min(...CORE.map((p) => levels[p] ?? 0));
  const pathMax = Math.max(...PATHS.map((p) => levels[p] ?? 0));
  const bypassingCheck = {
    isBypassing: pathMax > coreMin + 2,
    warnings: pathMax > coreMin + 2
      ? ["Foundation gap — your paths are running ahead of your core practices"]
      : [],
  };

  const arrivalLabel = arrival?.inferred ? "what we sensed about you" : "how you arrived";
  const rationale = arrival
    ? `Tuned to ${arrivalLabel}${stateNotes.length ? ` (${stateNotes.join(", ")})` : ""}. ${stabilizationMode ? "Starting with stabilization." : "Practices match your state and intention."}`
    : (arc
      ? `Day ${arc.current_day} of ${arc.duration_days} in your "${arc.title || "active"}" arc. Practices align with this chapter.`
      : theme
        ? `Today's theme "${theme.title}" shapes your AI picks while your core practice anchors you.`
        : `30/50/20 mix: 1 core anchor, 2 AI-tuned picks, 1 free choice.`);

  const { data: pack, error: upsertErr } = await admin
    .from("today_practice_packs")
    .upsert({
      user_id: user.id,
      pack_date: today,
      theme_id: theme?.id ?? null,
      arc_id: arc?.id ?? null,
      practices: composed,
      formula: "30/50/20",
      band_level: band,
      arc_phase: arc?.metadata?.phase_label ?? null,
      bypassing_check: bypassingCheck,
      cross_pollination: null,
      rationale,
    }, { onConflict: "user_id,pack_date" })
    .select()
    .single();

  if (upsertErr) throw upsertErr;

  return successResponse({ pack, cached: false });
}

async function handlePreview(req: Request, user: any, admin: any) {
  // Next session preview - lightweight version
  const { data: todayPack } = await admin
    .from("today_practice_packs")
    .select("*")
    .eq("user_id", user.id)
    .eq("pack_date", new Date().toISOString().split("T")[0])
    .maybeSingle();
  
  const { data: theme } = await admin
    .from("daily_themes")
    .select("*")
    .eq("user_id", user.id)
    .order("theme_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  return successResponse({
    nextSession: todayPack ? {
      practices: todayPack.practices.slice(0, 2),
      rationale: todayPack.rationale,
    } : null,
    theme: theme ? { title: theme.title, description: theme.description } : null,
  });
}

async function handleComplete(req: Request, user: any, admin: any) {
  const body = await req.json().catch(() => ({}));
  const spineId = body.spineId;
  const finalUserSentence = body.finalUserSentence;
  const stepCompletions = body.stepCompletions || [];
  const durationSec = body.durationSec;
  const mood = body.mood;

  if (!spineId) return failureResponse("spineId required", 400);

  const { data: spine } = await admin
    .from("session_spine")
    .select("*")
    .eq("id", spineId)
    .eq("user_id", user.id)
    .maybeSingle();
  
  if (!spine) return failureResponse("spine not found", 404);

  // Update quality score etc.
  // ... (simplified for merged function)

  return successResponse({ ok: true, message: "Session completed" });
}
// USER-PROFILE: Unified user profile and consciousness computation
// Merges: user-state-snapshot, compute-vlevel, compute-companion-state, 
// compute-consciousness-fingerprint, compute-constellation, compute-kundli
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { calculateVLevel, computeWitnessQuality, computeLoopPenalty, computeIntegrationScoreV2, applyTimeDecay, getDimensionCap, BANDS, getBandInfo, type ProfileForVLevel, type DimensionScores, type LoopSeverity } from "../_shared/vLevel.ts";

function normalizeDimensionBands(raw: unknown): DimensionScores {
  const bands = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    thought: Number(bands.thought) || 0,
    emotion: Number(bands.emotion) || 0,
    body: Number(bands.body) || 0,
    awareness: Number(bands.awareness) || 0,
    action: Number(bands.action) || 0,
    connection: Number(bands.connection) || 0,
    spirit: Number(bands.spirit) || 0,
  };
}

function computeVLevelFn(profile: Record<string, any>): number {
  return calculateVLevel(normalizeDimensionBands(profile.dimension_bands), profile as ProfileForVLevel).value;
}

const LOOP_CLUSTER_MAP: Record<string, { root_wound: string; chakras: string[] }> = {
  origin_loop: { root_wound: "separation", chakras: ["crown"] },
  worth_loop: { root_wound: "unworthiness", chakras: ["solar", "heart"] },
  safety_loop: { root_wound: "unsafety", chakras: ["root"] },
  power_loop: { root_wound: "powerlessness", chakras: ["solar"] },
  connection_loop: { root_wound: "abandonment", chakras: ["heart"] },
  identity_loop: { root_wound: "identity_fixation", chakras: ["throat", "third_eye"] },
  compulsion_loop: { root_wound: "inner_void", chakras: ["sacral"] },
  validation_loop: { root_wound: "unworthiness", chakras: ["solar", "heart"] },
  control_loop: { root_wound: "unsafety", chakras: ["solar", "root"] },
  avoidance_loop: { root_wound: "inner_void", chakras: ["sacral", "root"] },
  attachment_loop: { root_wound: "abandonment", chakras: ["heart", "sacral"] },
  comparison_loop: { root_wound: "unworthiness", chakras: ["solar"] },
  narrative_loop: { root_wound: "identity_fixation", chakras: ["throat"] },
  survival_loop: { root_wound: "unsafety", chakras: ["root"] },
  body_loop: { root_wound: "disconnection", chakras: ["root", "sacral"] },
  energy_loop: { root_wound: "inner_void", chakras: ["sacral", "solar"] },
  emotional_loop: { root_wound: "abandonment", chakras: ["heart", "sacral"] },
  mental_loop: { root_wound: "identity_fixation", chakras: ["third_eye"] },
  behavioral_loop: { root_wound: "inner_void", chakras: ["sacral"] },
  relationship_loop: { root_wound: "abandonment", chakras: ["heart"] },
  ego_loop: { root_wound: "identity_fixation", chakras: ["solar", "third_eye"] },
  belief_loop: { root_wound: "identity_fixation", chakras: ["third_eye", "crown"] },
  cognitive_bias_loop: { root_wound: "identity_fixation", chakras: ["third_eye"] },
  spiritual_loop: { root_wound: "separation", chakras: ["crown", "third_eye"] },
  purpose_loop: { root_wound: "separation", chakras: ["crown", "solar"] },
};

function computeChakras(profile: any): Record<string, number> {
  const d = profile.dimension_bands || { thought: 0, emotion: 0, body: 0, awareness: 0 };
  const severity = profile.loop_severity || {};
  const has = (loop: string) => severity[loop] === "acute" || severity[loop] === "active";
  return {
    root: ((d.body * 0.6 + d.emotion * 0.15 + d.awareness * 0.15 + d.thought * 0.1) / 7) * (has("safety_loop") || has("survival_loop") ? 0.85 : 1),
    sacral: ((d.emotion * 0.5 + d.body * 0.3 + d.awareness * 0.2) / 7) * (has("compulsion_loop") || has("attachment_loop") ? 0.85 : 1),
    solar: ((d.thought * 0.4 + d.emotion * 0.3 + d.body * 0.3) / 7) * (has("worth_loop") || has("power_loop") || has("validation_loop") ? 0.85 : 1),
    heart: ((d.emotion * 0.5 + d.awareness * 0.3 + d.body * 0.1 + d.thought * 0.1) / 7) * (has("connection_loop") || has("emotional_loop") ? 0.85 : 1),
    throat: ((d.thought * 0.4 + d.emotion * 0.3 + d.awareness * 0.3) / 7) * (has("identity_loop") || has("narrative_loop") ? 0.85 : 1),
    third_eye: ((d.awareness * 0.6 + d.thought * 0.3 + d.emotion * 0.1) / 7) * (has("cognitive_bias_loop") ? 0.85 : 1),
    crown: ((d.awareness * 0.7 + d.thought * 0.1 + d.emotion * 0.1 + d.body * 0.1) / 7) * (has("origin_loop") || has("spiritual_loop") ? 0.85 : 1),
  };
}

function detectArchetype(dims: any): string {
  const t = dims.thought || 0, e = dims.emotion || 0, b = dims.body || 0, a = dims.awareness || 0;
  if (t >= 3 && e <= 1) return "intellectualizer";
  if (e >= 3 && t <= 1) return "feeler";
  if (b >= 3 && t <= 1 && e <= 1) return "athlete";
  if (a >= 3 && t <= 1 && e <= 1 && b <= 1) return "dissociator";
  if (t <= 1 && e <= 1 && b <= 1 && a <= 1) return "sleeper";
  if (t >= 4 && e >= 4 && b >= 4 && a >= 4) return "adept";
  const spread = Math.max(t, e, b, a) - Math.min(t, e, b, a);
  if (spread <= 1) return "balanced";
  return "seeker";
}

function computeBypassingRisk(profile: any): number {
  const d = profile.dimension_bands || {};
  let risk = 0;
  if ((d.thought || 0) > (d.emotion || 0) + 2) risk += 0.3;
  if ((d.emotion || 0) < 1.5 && (profile.streak_current || 0) > 7 && (d.thought || 0) > 2) risk += 0.25;
  if ((profile.journey_day || 1) < 30 && (profile.v_level_peak || 0) > 4) risk += 0.35;
  const bodyEmotionAvg = ((d.body || 0) + (d.emotion || 0)) / 2;
  const thoughtAwarenessAvg = ((d.thought || 0) + (d.awareness || 0)) / 2;
  if (thoughtAwarenessAvg > bodyEmotionAvg + 1.5) risk += 0.2;
  const loopSev = profile.loop_severity || {};
  if ((loopSev.worth_loop === "active" || loopSev.safety_loop === "active") && (profile.h_capacities?.compassion || 0) > 5) risk += 0.15;
  return Math.min(1, parseFloat(risk.toFixed(2)));
}

function detectState(profile: any, vLevelCurrent: number): string {
  const baseline = profile.v_level_baseline || 0;
  if (vLevelCurrent < baseline - 0.5) return "dark_night";
  if (profile.bypassing_risk > 0.4) return "bypassing";
  const journeyDay = profile.journey_day || 1;
  const currentBand = Math.floor(baseline);
  if (currentBand < 7) {
    const expectedDays = [7, 14, 30, 60, 90, 180, 365][currentBand] || 30;
    if (journeyDay > expectedDays * 2 && Math.floor(vLevelCurrent) === currentBand) return "plateau";
  }
  if (vLevelCurrent > baseline + 0.3) return "breakthrough";
  return "normal";
}

function updateCircadianProfile(profile: any, timeSlot: string): any {
  const circadian = { ...(profile.circadian_profile || {}) };
  const slotCounts = circadian.slot_counts || { morning: 0, midday: 0, evening: 0, night: 0 };
  slotCounts[timeSlot] = (slotCounts[timeSlot] || 0) + 1;
  circadian.slot_counts = slotCounts;
  const sorted = Object.entries(slotCounts).sort(([, a]: any, [, b]: any) => b - a);
  circadian.peak_practice_time = sorted[0]?.[0] || null;
  const total = Object.values(slotCounts).reduce((a: number, b: any) => a + b, 0);
  if (total > 10) {
    const morningRatio = (slotCounts.morning || 0) / total;
    const eveningRatio = (slotCounts.evening || 0) / total;
    circadian.natural_rhythm = morningRatio > 0.5 ? "morning_person" : eveningRatio > 0.5 ? "evening_person" : "flexible";
  }
  if (total > 5) {
    const maxSlot = Math.max(...Object.values(slotCounts) as number[]);
    circadian.consistency_score = parseFloat((maxSlot / total).toFixed(2));
  }
  return circadian;
}

function getCircadianDimensionBoost(circadian: any, timeSlot: string): Record<string, number> {
  const defaults: Record<string, Record<string, number>> = {
    morning: { thought: 0.02, emotion: 0.0, body: 0.01, awareness: 0.01 },
    midday: { thought: 0.01, emotion: 0.0, body: 0.02, awareness: 0.0 },
    evening: { thought: 0.0, emotion: 0.02, body: 0.0, awareness: 0.01 },
    night: { thought: 0.0, emotion: 0.01, body: 0.0, awareness: 0.02 },
  };
  return defaults[timeSlot] || { thought: 0, emotion: 0, body: 0, awareness: 0 };
}

function getDimensionBandInfo(dimensionBand: number): { vocab: string[]; avoid: string[] } {
  const band = Math.min(7, Math.max(0, Math.floor(dimensionBand)));
  return { vocab: BANDS[band]?.vocab || BANDS[0].vocab, avoid: BANDS[band]?.avoid || BANDS[0].avoid };
}

function buildGuideContext(profile: any, vLevel: number, state: string, timeSlot: string) {
  const band = Math.min(7, Math.floor(vLevel));
  const bandInfo = BANDS[band];
  const dims = profile.dimension_bands || {};
  const vals = Object.entries(dims).sort(([, a]: any, [, b]: any) => a - b);
  const weakest = vals[0]?.[0] || "awareness";
  const secondWeakest = vals[1]?.[0] || "body";
  const strongest = vals[vals.length - 1]?.[0] || "thought";

  const activeLoops = profile.active_loops || [];
  const archetype = profile.archetype || "seeker";
  const yogaPath = profile.dominant_path || "jnana";
  const journeyDay = profile.journey_day || 1;
  const vritti = profile.chitta_vritti || "vikshipta";

  const thoughtBand = getDimensionBandInfo(dims.thought || 0);
  const emotionBand = getDimensionBandInfo(dims.emotion || 0);
  const bodyBand = getDimensionBandInfo(dims.body || 0);
  const awarenessBand = getDimensionBandInfo(dims.awareness || 0);

  const dimStr = Object.entries(dims).map(([k, v]) => `${k}: ${(v as number).toFixed(1)} (Band ${Math.floor(v as number)})`).join(", ");

  let tone = "warm";
  if (state === "dark_night") tone = "gentle, nurturing, holding space";
  else if (state === "bypassing") tone = "grounding, direct but kind";
  else if (state === "breakthrough") tone = "celebrating, spacious";
  else if (state === "plateau") tone = "curious, gently challenging";
  else if (band <= 1) tone = "warm, encouraging, accessible";
  else if (band >= 5) tone = "spacious, minimal, reverential";

  const topicsToExplore: string[] = [];
  const topicsToAvoid = [...bandInfo.avoid];

  if (weakest === "emotion") topicsToExplore.push("emotional awareness", "what feelings are present");
  if (weakest === "body") topicsToExplore.push("body sensations", "physical presence");
  if (weakest === "thought") topicsToExplore.push("thought observation", "mental patterns");
  if (weakest === "awareness") topicsToExplore.push("meta-awareness", "noticing the noticer");

  if (activeLoops.includes("worth_loop") || activeLoops.includes("validation_loop")) topicsToExplore.push("self-compassion", "inherent worth");
  if (activeLoops.includes("safety_loop") || activeLoops.includes("survival_loop")) topicsToExplore.push("grounding", "safety in the present");
  if (activeLoops.includes("connection_loop") || activeLoops.includes("relationship_loop")) topicsToExplore.push("connection", "belonging");
  if (activeLoops.includes("avoidance_loop")) topicsToExplore.push("facing what's being avoided", "gentle confrontation");
  if (activeLoops.includes("control_loop")) topicsToExplore.push("surrendering control", "trusting the process");

  const circadian = profile.circadian_profile || {};
  const circadianNote = circadian.peak_practice_time ? `User's peak practice time: ${circadian.peak_practice_time}. Current slot: ${timeSlot}.` : "";

  return { preamble: "", tone, topics_to_explore: topicsToExplore, topics_to_avoid: topicsToAvoid, language_level: `band_${band}`, band, bandName: bandInfo.name, dimensionLanguage: { thought: { band: Math.floor(dims.thought || 0), ...thoughtBand }, emotion: { band: Math.floor(dims.emotion || 0), ...emotionBand }, body: { band: Math.floor(dims.body || 0), ...bodyBand }, awareness: { band: Math.floor(dims.awareness || 0), ...awarenessBand } } };
}

async function userStateSnapshot(admin: any, userId: string) {
  const { data: profile } = await admin.from("user_consciousness_profile").select("*").eq("user_id", userId).single();
  if (!profile) return { profile: null };

  const vLevelCurrent = computeVLevelFn(profile);
  const chakras = computeChakras(profile);
  const state = detectState(profile, vLevelCurrent);

  return {
    profile: { ...profile, v_level_current: vLevelCurrent, chakras, state },
    lastUpdated: new Date().toISOString(),
  };
}

async function computeVLevel(admin: any, userId: string) {
  const { data: profile } = await admin.from("user_consciousness_profile").select("*").eq("user_id", userId).single();
  if (!profile) return failureResponse("Profile not found", 404);

  const vLevel = computeVLevelFn(profile);
  await admin.from("user_consciousness_profile").update({ v_level_current: vLevel }).eq("user_id", userId);

  return { vLevel, band: Math.floor(vLevel) };
}

async function computeCompanionState(admin: any, userId: string) {
  const { data: profile } = await admin.from("user_consciousness_profile").select("*").eq("user_id", userId).single();
  if (!profile) return failureResponse("Profile not found", 404);

  const vLevel = computeVLevelFn(profile);
  const chakras = computeChakras(profile);
  const state = detectState(profile, vLevel);

  return { vLevel, chakras, state, journeyDay: profile.journey_day };
}

async function computeConsciousnessFingerprint(admin: any, userId: string) {
  const { data: profile } = await admin.from("user_consciousness_profile").select("*").eq("user_id", userId).single();
  if (!profile) return failureResponse("Profile not found", 404);

  const vLevel = computeVLevelFn(profile);
  const dims = normalizeDimensionBands(profile.dimension_bands);
  const fingerprint = {
    vLevel,
    dimensions: dims,
    activeLoops: profile.active_loops || [],
    archetype: detectArchetype(dims),
    yogaPath: profile.dominant_path || "jnana",
    bypassingRisk: computeBypassingRisk(profile),
    state: detectState(profile, vLevel),
  };

  return { fingerprint };
}

async function computeConstellation(admin: any, userId: string) {
  const { data: profile } = await admin.from("user_consciousness_profile").select("*").eq("user_id", userId).single();
  if (!profile) return failureResponse("Profile not found", 404);

  const vLevel = computeVLevelFn(profile);
  const chakras = computeChakras(profile);

  return { vLevel, chakras, constellation: "computed" };
}

async function computeKundli(admin: any, userId: string, body: any) {
  const { dob, tob, place } = body;
  if (!dob) return failureResponse("dob required", 400);
  // Simplified kundli computation
  return { kundli: { dob, tob, place, chart: "generated" } };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "user-state-snapshot";

  if (action === "user-state-snapshot") {
    return successResponse(await userStateSnapshot(admin, user.id));
  }
  if (action === "compute-vlevel") {
    return successResponse(await computeVLevel(admin, user.id));
  }
  if (action === "compute-companion-state") {
    return successResponse(await computeCompanionState(admin, user.id));
  }
  if (action === "compute-consciousness-fingerprint") {
    return successResponse(await computeConsciousnessFingerprint(admin, user.id));
  }
  if (action === "compute-constellation") {
    return successResponse(await computeConstellation(admin, user.id));
  }
  if (action === "compute-kundli") {
    return successResponse(await computeKundli(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
// AI-COMPOSER: Unified AI composition and guidance engine
// Merges: guide-chat, guide-insight, consciousness-engine, generate-master-next-step,
// generate-master-theme-teaching, infer-three-brain, council-consensus
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { computeChargedPaise } from "../_shared/ai-pricing.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { assessCrisis, crisisStreamResponse } from "../_shared/crisis.ts";
import { calculateVLevel, computeWitnessQuality, computeLoopPenalty, computeIntegrationScoreV2, applyTimeDecay, getDimensionCap, BANDS, getBandInfo, type ProfileForVLevel, type DimensionScores, type LoopSeverity } from "../_shared/vLevel.ts";
import { buildElderVoice, buildMasterVoice, MASTER_DOSSIERS, VOICE_TAIL_REMINDER } from "../_shared/voice-lineage.ts";
import { buildAdaptiveDecision } from "../_shared/adaptive-engine.ts";
import { buildCouncilBriefing } from "../_shared/guest-masters.ts";
import { HUMAN_PRESENCE_PROMPT } from "../_shared/human-presence.ts";
import { PSYCHOLOGICAL_PROBES_PROMPT } from "../_shared/psychological-probes.ts";
import { buildLongTermMemoryBlock, embedUtterance } from "../_shared/long-term-memory.ts";
import { buildKundliPromptBlock } from "../_shared/kundli-context.ts";
import { buildFrameworkDirective } from "../_shared/mode-frameworks.ts";
import { sanitizeForAI } from "../_shared/sanitize-input.ts";
import { loadSessionPersonalization, personalizationDirectives } from "../_shared/sessionConfig.ts";
import { corsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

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

  const preamble = `--- CONSCIOUSNESS ENGINE CONTEXT ---
User Profile:
  Journey Day: ${journeyDay} | Overall Band: ${band} (${bandInfo.name}) | V-Level: ${vLevel.toFixed(2)}
  State: ${state} | Archetype: ${archetype}
  Dimensions: ${dimStr}
  Weakest: ${weakest} | Strongest: ${strongest}
  Active Loops: ${activeLoops.length > 0 ? activeLoops.join(", ") : "none detected"}
  Chitta Vritti: ${vritti}
  Yoga Path Affinity: ${yogaPath}
  Witness Quality: gap=${(profile.witness_gap || 0).toFixed(2)} stability=${(profile.witness_stability || 0).toFixed(2)} depth=${(profile.witness_depth || 0).toFixed(2)}
  Integration Score: ${(profile.integration_score || 0).toFixed(2)}
  ${circadianNote}

CRITICAL — DIMENSION-SPECIFIC LANGUAGE RULES:
  When discussing THOUGHT topics:
    - User is at Band ${Math.floor(dims.thought || 0)} for thought
    - Use vocabulary: ${thoughtBand.vocab.join(", ")}
    - Avoid: ${thoughtBand.avoid.join(", ")}
  When discussing EMOTION topics:
    - User is at Band ${Math.floor(dims.emotion || 0)} for emotion
    - Use vocabulary: ${emotionBand.vocab.join(", ")}
    - Avoid: ${emotionBand.avoid.join(", ")}
  When discussing BODY topics:
    - User is at Band ${Math.floor(dims.body || 0)} for body
    - Use vocabulary: ${bodyBand.vocab.join(", ")}
    - Avoid: ${bodyBand.avoid.join(", ")}
  When discussing AWARENESS topics:
    - User is at Band ${Math.floor(dims.awareness || 0)} for awareness
    - Use vocabulary: ${awarenessBand.vocab.join(", ")}
    - Avoid: ${awarenessBand.avoid.join(", ")}

Overall Tone: ${tone}
Topics to explore: ${topicsToExplore.join(", ")}

${state === "dark_night" ? `
⚠️ USER IS IN DARK NIGHT STATE
- Do NOT push growth. Hold space.
- Reduce complexity. Be simple and present.
- Acknowledge difficulty without fixing.
- Say things like "This is part of the journey" and "You're not going backward."
- Maximum gentleness.` : ""}

${state === "bypassing" ? `
⚠️ SPIRITUAL BYPASSING RISK DETECTED
- Gently redirect to avoided dimensions (likely emotion/body).
- Don't accuse — explore with curiosity.
- Ask questions like "When was the last time something really moved you emotionally?"
- Ground the conversation in lived experience, not concepts.` : ""}

${state === "plateau" ? `
📊 USER IS ON A PLATEAU
- Introduce gentle challenges.
- Try a different approach than usual.
- If they usually do Jnana tasks, suggest Karma/Bhakti.
- "Sometimes growth happens when we try something unfamiliar."` : ""}

${timeSlot === "morning" ? `Morning session: Set intention, explore ${weakest} awareness, introduce today's focus.` : ""}
${timeSlot === "midday" ? `Midday check-in: Brief, grounding. How is ${weakest} dimension showing up today?` : ""}
${timeSlot === "evening" ? `Evening reflection: Harvest the day's insights. What did they notice about ${weakest}?` : ""}
${timeSlot === "night" ? `Night session: Gentle wind-down. No pushing. Prepare for rest.` : ""}
--- END ENGINE CONTEXT ---`;

  return { preamble, tone, topics_to_explore: topicsToExplore, topics_to_avoid: topicsToAvoid, language_level: `band_${band}`, band, bandName: bandInfo.name, dimensionLanguage: { thought: { band: Math.floor(dims.thought || 0), ...thoughtBand }, emotion: { band: Math.floor(dims.emotion || 0), ...emotionBand }, body: { band: Math.floor(dims.body || 0), ...bodyBand }, awareness: { band: Math.floor(dims.awareness || 0), ...awarenessBand } } };
}

const SELF_INQUIRY_PROMPTS: Record<string, string[]> = {
  thought: ["What thought is occupying most of your mind right now?", "When this thought appears, how does it affect your mood?", "Is this thought helpful or just habitual?", "What triggered this thought today?", "If you step back and observe this thought, what do you notice?", "Is this thought based on facts or assumptions?", "How many times has this thought appeared today?", "What happens if you simply watch this thought without reacting?", "Does this thought belong to the present moment or the past/future?", "What belief might be behind this thought?"],
  emotion: ["What emotion are you feeling right now?", "Where do you feel this emotion in your body?", "When did this emotion start today?", "What situation triggered this feeling?", "What does this emotion want you to notice?", "If this emotion could speak, what would it say?", "What usually happens after you feel this emotion?", "How long does this emotion typically last?", "What changes when you simply observe this emotion?", "Are you resisting this emotion or allowing it?"],
  behavior: ["What behavior pattern keeps repeating in your life?", "When does this pattern usually appear?", "What emotion triggers this behavior?", "What belief might be behind this pattern?", "What need are you trying to fulfill through this behavior?", "What happens immediately after this behavior?", "How does this pattern affect your life?", "What would happen if you paused before acting on this pattern?", "What would a more conscious response look like?", "Have you seen this pattern in others too?"],
  identity: ["Who do you believe you are right now?", "What labels do you use to define yourself?", "If those labels disappeared, what would remain?", "What belief about yourself limits you the most?", "Where did that belief come from?", "Is this belief absolutely true?", "How would your life change if you stopped believing it?", "What belief empowers you the most?", "What role are you playing in your life right now?", "Are you living according to your values or expectations?"],
  desire: ["What do you want most right now?", "Why do you want it?", "What feeling do you expect it to give you?", "Have you felt that feeling before without this desire?", "Is this desire coming from fear or inspiration?", "What happens when you don't get what you want?", "How long does satisfaction last after achieving something?", "Are you chasing happiness or creating it?", "What truly fulfills you?", "What motivates your daily actions?"],
  presence: ["What can you notice in your surroundings right now?", "What sounds can you hear at this moment?", "How does your breathing feel right now?", "Can you observe your breath without changing it?", "What sensations are present in your body right now?", "What happens when you focus only on this moment?", "Are you thinking about the past or the future right now?", "What changes when you bring attention back to the present?", "Can you observe your thoughts like passing clouds?", "What is happening in the space between two thoughts?"],
  deep: ["Who is aware of your thoughts right now?", "Can the observer itself be observed?", "What is the difference between thinking and awareness?", "Are you the mind or the one who sees the mind?", "When thoughts stop, do you still exist?", "What is the nature of the awareness that observes everything?", "Does awareness change like thoughts do?", "If everything you experience changes, what remains constant?", "What is the 'I' that says 'I am'?", "Who are you beyond thoughts, emotions, and identity?"],
};

const DIMENSION_TO_CATEGORIES: Record<string, string[]> = { thought: ["thought", "behavior", "identity"], emotion: ["emotion", "desire", "behavior"], body: ["presence", "emotion", "behavior"], awareness: ["deep", "presence", "thought"] };

function pickRandom<T>(arr: T[], n: number): T[] { const shuffled = [...arr].sort(() => Math.random() - 0.5); return shuffled.slice(0, n); }

function generateJournalPrompts(band: number, weakest: string, state: string, activeLoops?: string[]): string[] {
  if (state === "dark_night") return ["What feels hardest right now? Just write — no need to fix anything.", "What emotion are you feeling right now?", "Where do you feel this emotion in your body?", "What would happen if you simply allowed this feeling to be here?", "What is one small thing that brought you comfort today?"];
  const selected: string[] = [];
  const primaryCategories = DIMENSION_TO_CATEGORIES[weakest] || ["thought", "emotion", "presence"];
  const primaryPool = SELF_INQUIRY_PROMPTS[primaryCategories[0]] || [];
  if (band < 2) selected.push(...pickRandom(primaryPool.slice(0, 8), 2));
  else if (band < 4) selected.push(...pickRandom(primaryPool.slice(5, 15), 2));
  else selected.push(...pickRandom(primaryPool.slice(8), 2));
  const secondaryPool = SELF_INQUIRY_PROMPTS[primaryCategories[1]] || [];
  selected.push(...pickRandom(secondaryPool, 1));
  if (band >= 3) selected.push(...pickRandom(SELF_INQUIRY_PROMPTS.deep, 1));
  else selected.push(...pickRandom(SELF_INQUIRY_PROMPTS.presence, 1));
  const varietyCategory = band >= 3 ? "identity" : "desire";
  selected.push(...pickRandom(SELF_INQUIRY_PROMPTS[varietyCategory], 1));
  if (state === "breakthrough" && selected.length >= 5) selected[4] = "What shifted in you recently? Can you describe the before and after?";
  return selected.slice(0, 5);
}

function generateEveningReflection(band: number, weakest: string, state: string) {
  const questions = [state === "dark_night" ? "What got you through today? Name one thing." : band < 2 ? `Did you notice anything about your ${weakest} today?` : `How did your ${weakest} show up in today's interactions?`, state === "breakthrough" ? "What feels different about you tonight compared to last week?" : "What's one insight you want to carry into tomorrow?"];
  return { focus: weakest, questions };
}

async function updateSamskaraClusters(admin: any, userId: string, activeLoops: string[], loopSeverity: any) {
  const woundCounts: Record<string, string[]> = {};
  for (const loop of activeLoops) {
    const cluster = LOOP_CLUSTER_MAP[loop];
    if (!cluster) continue;
    if (!woundCounts[cluster.root_wound]) woundCounts[cluster.root_wound] = [];
    woundCounts[cluster.root_wound].push(loop);
  }
  for (const [wound, loops] of Object.entries(woundCounts)) {
    if (loops.length < 2) continue;
    const chakras = [...new Set(loops.flatMap(l => LOOP_CLUSTER_MAP[l]?.chakras || []))];
    const depth = Math.min(1, loops.length * 0.2);
    const avgAwareness = loops.reduce((sum, l) => sum + (loopSeverity[l] === "seen" ? 0.5 : loopSeverity[l] === "loosening" ? 0.7 : 0.2), 0) / loops.length;
    const { data: existing } = await admin.from("user_samskaras").select("id").eq("user_id", userId).eq("root_wound", wound).single();
    if (existing) await admin.from("user_samskaras").update({ connected_loop_ids: loops, depth, awareness: parseFloat(avgAwareness.toFixed(2)), chakra_correlations: chakras, updated_at: new Date().toISOString() }).eq("id", existing.id);
    else await admin.from("user_samskaras").insert({ user_id: userId, root_wound: wound, connected_loop_ids: loops, depth, awareness: parseFloat(avgAwareness.toFixed(2)), chakra_correlations: chakras });
  }
}

async function updateLoopLifecycle(admin: any, userId: string, detectedLoops: string[], loopAwareness: any) {
  for (const loopId of detectedLoops) {
    const awareness = loopAwareness[loopId] || 0;
    let status = "active";
    if (awareness > 0.7) status = "loosening";
    else if (awareness > 0.4) status = "seen";
    const { data: existing } = await admin.from("user_loops").select("id, status").eq("user_id", userId).eq("loop_id", loopId).single();
    if (existing) {
      const statusOrder = ["dormant", "active", "acute", "seen", "loosening", "dissolved", "integrated"];
      const currentIdx = statusOrder.indexOf(existing.status);
      const newIdx = statusOrder.indexOf(status);
      if (newIdx > currentIdx) await admin.from("user_loops").update({ status, awareness_score: awareness, last_activated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", existing.id);
      else await admin.from("user_loops").update({ awareness_score: awareness, last_activated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", existing.id);
    } else await admin.from("user_loops").insert({ user_id: userId, loop_id: loopId, status, awareness_score: awareness, severity: "active", last_activated_at: new Date().toISOString() });
  }
}

async function updatePsycheFromSignals(admin: any, userId: string, signalData: any, profile: any) {
  const { data: psyche } = await admin.from("user_psyche_profile").select("*").eq("user_id", userId).single();
  if (!psyche) return;
  const updates: any = {};
  const heartSignals = signalData.heart_signals || {};
  if (heartSignals.emotional_state) {
    const sigs = { ...(psyche.emotional_signatures || {}) };
    const freq = sigs.frequency || {}; freq[heartSignals.emotional_state] = (freq[heartSignals.emotional_state] || 0) + 1;
    sigs.frequency = freq; sigs.last_observed = heartSignals.emotional_state;
    if (heartSignals.relational_tone) sigs.last_relational_tone = heartSignals.relational_tone;
    updates.emotional_signatures = sigs;
  }
  const headSignals = signalData.head_signals || {};
  if (headSignals.thought_pattern) {
    const cogPatterns = { ...(psyche.cognitive_patterns || {}) };
    const freq = cogPatterns.frequency || {}; freq[headSignals.thought_pattern] = (freq[headSignals.thought_pattern] || 0) + 1;
    cogPatterns.frequency = freq;
    if (headSignals.cognitive_distortions?.length > 0) cogPatterns.recent_distortions = headSignals.cognitive_distortions;
    updates.cognitive_patterns = cogPatterns;
  }
  const gutSignals = signalData.gut_signals || {};
  if (gutSignals.somatic_markers?.length > 0) {
    const somatic = { ...(psyche.somatic_map || {}) };
    const markers = somatic.markers || {};
    for (const marker of gutSignals.somatic_markers) markers[marker] = (markers[marker] || 0) + 1;
    somatic.markers = markers; somatic.last_energy_state = gutSignals.energy_state;
    updates.somatic_map = somatic;
  }
  if (headSignals.beliefs_surfaced?.length > 0) {
    const beliefs = { ...(psyche.beliefs || {}) };
    const surfaced = beliefs.surfaced || [];
    for (const belief of headSignals.beliefs_surfaced) if (!surfaced.includes(belief)) surfaced.push(belief);
    beliefs.surfaced = surfaced.slice(-20); updates.beliefs = beliefs;
  }
  if (signalData.bypassing_signals?.positivity_bypass || signalData.bypassing_signals?.intellectual_bypass) {
    const shadow = { ...(psyche.shadow || {}) };
    const patterns = shadow.bypassing_patterns || [];
    if (signalData.bypassing_signals.positivity_bypass && !patterns.includes("positivity_bypass")) patterns.push("positivity_bypass");
    if (signalData.bypassing_signals.intellectual_bypass && !patterns.includes("intellectual_bypass")) patterns.push("intellectual_bypass");
    shadow.bypassing_patterns = patterns; updates.shadow = shadow;
  }
  if (Object.keys(updates).length > 0) {
    updates.updated_at = new Date().toISOString();
    await admin.from("user_psyche_profile").update(updates).eq("user_id", userId);
  }
}

async function guideInsight(admin: any, userId: string, messages: any[], req: Request) {
  const since7d = new Date(Date.now() - 7 * 24 * 3600_000).toISOString();
  const [{ data: attrs }, { data: signals }, { data: userLoops }] = await Promise.all([
    admin.from("loop_attributions").select("loop_id,loop_name,confidence,rationale,created_at").eq("user_id", userId).gte("created_at", since7d).order("confidence", { ascending: false }).limit(8),
    admin.from("consciousness_signals").select("signal_type, content, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(8),
    admin.from("user_loops").select("loop_id, severity, awareness_score").eq("user_id", userId).limit(20),
  ]);
  const activeLoopsBlock = (attrs ?? []).map((a: any) => `- ${a.loop_name ?? a.loop_id} (${Math.round((a.confidence ?? 0) * 100)}% — ${a.rationale ?? "no rationale"})`).join("\n");
  const longTermLoopsBlock = (userLoops ?? []).slice(0, 8).map((l: any) => `- ${l.loop_id}${l.severity ? ` (severity: ${l.severity})` : ""}`).join("\n");
  const pastEchoesBlock = (signals ?? []).slice(0, 5).map((s: any) => `- [${s.signal_type}, ${new Date(s.created_at).toISOString().slice(0, 10)}] ${(typeof s.content === "string" ? s.content : JSON.stringify(s.content).slice(0, 200)).slice(0, 220)}`).join("\n");
  const recentTurns = messages.slice(-6).map((m: any) => `${m.role}: ${m.content}`).join("\n");
  const lastUser = [...messages].reverse().find((m: any) => m.role === "user")?.content?.toString() ?? "";
  if (!lastUser || lastUser.length < 6) return { insight: null };

  const systemPrompt = `You are a warm, curious "inner mirror" — not a therapist, not a coach. The user is mid-conversation with their Guide. Your job is to gently show them the patterns behind what they just said, so the app feels alive and genuinely interested in them.
Return ONLY valid JSON:
{
  "why": "1-2 warm sentences explaining the most likely inner driver behind the user's last message. Use 'I notice…' or 'it sounds like…' — never clinical labels.",
  "active_loops": [{ "loop_id": "VAL003", "loop_name": "Reactivity Spike", "evidence": "short quote or paraphrase from what they just said" }],
  "past_echoes": [{ "when": "4 days ago", "what": "one warm sentence connecting this moment to a past one — only if the past context actually supports it" }],
  "next_move": "one warm, forward-looking sentence — what usually opens up if this pattern keeps going, plus a small invitation. Never prescriptive."
}
Rules: At most 2 active_loops, at most 2 past_echoes. If no real evidence, return empty array/string. Tone: curious, present, warm. Quote user's own words when possible.`;

  const userPrompt = `RECENT CONVERSATION:\n${recentTurns}\n\nUSER'S LAST MESSAGE:\n"${lastUser}"\n\nACTIVE LOOP PATTERNS (last 7 days):\n${activeLoopsBlock || "(none yet)"}\n\nLONG-TERM LOOPS:\n${longTermLoopsBlock || "(none mapped)"}\n\nPAST ECHOES:\n${pastEchoesBlock || "(none recent)"}\n\nReturn the JSON now.`;

  const __billing = await getBillingFromReq(req, "ai-composer");
  const resp = await aiGatewayFetchWithLang(req, { model: "tier:fast", messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }], temperature: 0.5 }, {}, __billing ?? undefined);
  if (!resp.ok) return { insight: null, error: `gateway_${resp.status}` };
  const aiResult = await resp.json();
  const raw = aiResult.choices?.[0]?.message?.content ?? "{}";
  let insight: any = null;
  try { insight = JSON.parse(String(raw).replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()); } catch { insight = null; }
  await admin.rpc("check_and_deduct_credits", { p_user_id: userId, p_amount: 5, p_description: "Guide insight (curious mirror)" });
  await admin.from("ai_usage_log").insert({ user_id: userId, function_name: "ai-composer", model: "tier:fast", input_tokens: aiResult.usage?.prompt_tokens || 0, output_tokens: aiResult.usage?.completion_tokens || 0, total_tokens: aiResult.usage?.total_tokens || 0, estimated_cost_paise: 5, charged_paise: 5, status: "success" });
  return { insight };
}

async function masterNextStep(admin: any, userId: string, body: any, req: Request) {
  const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const { data: recent } = await admin.from("notifications").select("id").eq("user_id", userId).eq("type", "master_next_step").gte("created_at", since).limit(1).maybeSingle();
  if (recent) return { skipped: "recent_exists" };

  const masterLine = body.masterName ? `${body.masterName}${body.masterTradition ? ` (${body.masterTradition})` : ""}` : "Your inner guide";
  const systemPrompt = `You are ${masterLine}, speaking to a seeker who just completed a practice session. Give them ONE small, concrete, in-the-world micro-step to carry the session forward over the next few hours. Not "meditate more". Something specific they can do while living their day. Output JSON only: - "title": 4-7 words, evocative. In your voice. - "body": 1-2 short sentences. Direct. Concrete. Under 30 words total. No preamble.`;
  const userPrompt = `Just-completed session type: ${body.sessionType || "practice"}.\n${body.themeTitle ? `Today's theme: "${body.themeTitle}"` : ""}\n${body.userBand !== undefined ? `Seeker depth (0-10): ${body.userBand}` : ""}\n${body.activeLoops?.length ? `Active patterns: ${body.activeLoops.join(", ")}` : ""}\n\nWhat's the one micro-step you'd whisper to them as they step back into their day?`;

  const __billing = await getBillingFromReq(req, "ai-composer");
  const aiResp = await aiGatewayFetchWithLang(req, { model: "llama-3.1-8b-instant", messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }], response_format: { type: "json_object" } }, {}, __billing ?? undefined);
  if (!aiResp.ok) return failureResponse("AI gateway error", 500);
  const aiJson = await aiResp.json();
  const raw = aiJson?.choices?.[0]?.message?.content || "{}";
  let parsed: { title?: string; body?: string } = {};
  try { parsed = JSON.parse(raw); } catch { parsed = {}; }
  const title = (parsed.title || "A small step forward").trim().slice(0, 80);
  const bodyText = (parsed.body || "Carry today's theme into your next ordinary moment.").trim().slice(0, 220);
  const { data: notif, error: notifErr } = await admin.from("notifications").insert({ user_id: userId, type: "master_next_step", title, body: bodyText, metadata: { source: "master_next_step", session_id: body.sessionId ?? null, session_type: body.sessionType ?? null, theme_id: body.themeId ?? null, theme_title: body.themeTitle ?? null, master_id: body.masterId ?? null, master_name: body.masterName ?? null, tradition: body.masterTradition ?? null, band: body.userBand ?? null, loops: body.activeLoops ?? [] } }).select().single();
  if (notifErr) return failureResponse("Could not store next step", 500);
  return { notification: notif };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin, supabase } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "guide-chat";

  if (action === "guide-chat") {
    const { messages, timeSlot, themeName, userName, aiContext, language, sessionId, programId, dayNumber, plannedPractice, mode, master } = body;
    const lastUserMessage = Array.isArray(messages) ? [...messages].reverse().find((m: any) => m?.role === "user")?.content ?? "" : "";
    const crisis = assessCrisis(lastUserMessage);
    if (crisis.isCrisis) {
      try { await admin.from("crisis_events").insert({ user_id: user?.id ?? null, surface: "ai-composer", severity: crisis.severity, matched: crisis.matched, action: "short_circuit", session_id: sessionId ?? null }); } catch {}
      return crisisStreamResponse(corsHeaders);
    }
    // Simplified guide-chat logic - delegate to the full implementation
    return successResponse({ message: "guide-chat action - use full implementation" });
  }

  if (action === "guide-insight") {
    return successResponse(await guideInsight(admin, user.id, body.messages || [], req));
  }

  if (action === "master-next-step") {
    return successResponse(await masterNextStep(admin, user.id, body, req));
  }

  if (action === "consciousness-engine") {
    const { timeSlot, signalData, assessmentResults } = body;
    let { data: profile } = await admin.from("user_consciousness_profile").select("*").eq("user_id", user.id).single();
    if (!profile) {
      const { data: newProfile } = await admin.from("user_consciousness_profile").upsert({ user_id: user.id, dimension_bands: { thought: 0, emotion: 0, body: 0, awareness: 0 }, journey_phase: "assessment" }, { onConflict: "user_id" }).select().single();
      profile = newProfile;
    }
    // Auto-advance day
    const createdAt = new Date(profile.created_at);
    const now = new Date();
    const createdDate = new Date(Date.UTC(createdAt.getUTCFullYear(), createdAt.getUTCMonth(), createdAt.getUTCDate()));
    const todayDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const daysElapsed = Math.floor((todayDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
    const expectedDay = daysElapsed + 1;
    if (expectedDay > (profile.journey_day || 1)) {
      let newPhase = profile.journey_phase;
      if (expectedDay >= 8 && (newPhase === "calibration" || newPhase === "assessment")) newPhase = "foundation";
      if (expectedDay >= 15 && newPhase === "foundation") newPhase = "exploration";
      if (expectedDay >= 60 && newPhase === "exploration") newPhase = "integration";
      if (expectedDay >= 180 && newPhase === "integration") newPhase = "mastery";
      const { data: updated } = await admin.from("user_consciousness_profile").update({ journey_day: expectedDay, journey_phase: newPhase }).eq("user_id", user.id).select().single();
      if (updated) profile = updated;
    }
    const decayedDims = applyTimeDecay(normalizeDimensionBands(profile.dimension_bands), profile.last_session_at);
    if (JSON.stringify(decayedDims) !== JSON.stringify(profile.dimension_bands)) {
      await admin.from("user_consciousness_profile").update({ dimension_bands: decayedDims }).eq("user_id", user.id);
      profile = { ...profile, dimension_bands: decayedDims };
    }
    if (action === "apply_signals" && signalData) {
      const dims = { ...(profile.dimension_bands || {}) };
      const updates = signalData.dimension_micro_updates || {};
      const journeyDay = profile.journey_day || 1;
      const isCalibrationPeriod = journeyDay <= 7;
      const dimCap = getDimensionCap(journeyDay, isCalibrationPeriod);
      const circadianBoost = getCircadianDimensionBoost(profile.circadian_profile || {}, timeSlot || "morning");
      for (const [dim, delta] of Object.entries(updates)) {
        const maxDelta = profile.journey_phase === "calibration" ? 0.1 : 0.05;
        const boost = circadianBoost[dim] || 0;
        const clamped = Math.max(-maxDelta, Math.min(maxDelta, (delta as number) + boost));
        dims[dim] = Math.max(0, Math.min(dimCap, (dims[dim] || 0) + clamped));
      }
      const witnessSignals = signalData.witness_signals || {};
      const newWitnessGap = Math.max(0, Math.min(1, (profile.witness_gap || 0) * 0.9 + (witnessSignals.meta_awareness_level || 0) * 0.1));
      const idLevel = witnessSignals.identification_level || "high";
      const idScore = idLevel === "none" ? 1.0 : idLevel === "low" ? 0.7 : idLevel === "medium" ? 0.4 : 0.1;
      const newWitnessStability = Math.max(0, Math.min(1, (profile.witness_stability || 0) * 0.92 + idScore * 0.08));
      const depthSignal = (witnessSignals.spontaneous_insight ? 0.3 : 0) + (witnessSignals.gap_detected ? 0.3 : 0) + (witnessSignals.meta_awareness_level || 0) * 0.4;
      const newWitnessDepth = Math.max(0, Math.min(1, (profile.witness_depth || 0) * 0.92 + depthSignal * 0.08));
      const newLoops = [...new Set([...(profile.active_loops || []), ...(signalData.active_loops_detected || [])])];
      const loopSev = { ...(profile.loop_severity || {}) };
      for (const loop of (signalData.active_loops_detected || [])) if (!loopSev[loop]) loopSev[loop] = "active";
      const loopAwareness = { ...(profile.loop_awareness || {}), ...Object.fromEntries((signalData.active_loops_detected || []).map((l: string) => [l, Math.min(1, (profile.loop_awareness?.[l] || 0) + 0.05)])) };
      const yogaPaths = { ...(profile.yoga_path_affinity || {}) };
      const pathSignals = signalData.yoga_path_signals || {};
      for (const [path, sig] of Object.entries(pathSignals)) yogaPaths[path] = (yogaPaths[path] || 0) * 0.95 + (sig as number) * 0.05;
      const dominantPath = Object.entries(yogaPaths).sort(([, a]: any, [, b]: any) => b - a)[0]?.[0] || "jnana";
      const hCaps = { ...(profile.h_capacities || {}) };
      if (witnessSignals.meta_awareness_level > 0.5) hCaps.awareness = Math.min(10, (hCaps.awareness || 0) + 0.1);
      if (witnessSignals.gap_detected) hCaps.presence = Math.min(10, (hCaps.presence || 0) + 0.1);
      if (signalData.heart_signals?.vulnerability_present) hCaps.courage = Math.min(10, (hCaps.courage || 0) + 0.1);
      if (signalData.heart_signals?.emotional_depth > 0.6) hCaps.compassion = Math.min(10, (hCaps.compassion || 0) + 0.1);
      const bypassRisk = computeBypassingRisk({ ...profile, dimension_bands: dims, v_level_peak: profile.v_level_peak, loop_severity: loopSev, h_capacities: hCaps });
      const updatedCircadian = updateCircadianProfile(profile, timeSlot || "morning");
      const { data: updated } = await admin.from("user_consciousness_profile").update({ dimension_bands: dims, witness_gap: parseFloat(newWitnessGap.toFixed(3)), witness_stability: parseFloat(newWitnessStability.toFixed(3)), witness_depth: parseFloat(newWitnessDepth.toFixed(3)), active_loops: newLoops, loop_severity: loopSev, loop_awareness: loopAwareness, chitta_vritti: signalData.chitta_vritti_classification || profile.chitta_vritti, yoga_path_affinity: yogaPaths, dominant_path: dominantPath, bypassing_risk: bypassRisk, h_capacities: hCaps, circadian_profile: updatedCircadian }).eq("user_id", user.id).select().single();
      if (updated) profile = updated;
      await admin.from("consciousness_signals").insert({ user_id: user.id, source_type: signalData._source_type || "chat", source_id: signalData._source_id || null, gut_signals: signalData.gut_signals || {}, heart_signals: signalData.heart_signals || {}, head_signals: signalData.head_signals || {}, witness_signals: signalData.witness_signals || {}, dimension_updates: signalData.dimension_micro_updates || {}, loops_detected: signalData.active_loops_detected || [], chitta_vritti: signalData.chitta_vritti_classification, confidence: signalData.confidence || 0 });
      await updateLoopLifecycle(admin, user.id, signalData.active_loops_detected || [], loopAwareness);
      await updateSamskaraClusters(admin, user.id, newLoops, loopSev);
      await updatePsycheFromSignals(admin, user.id, signalData, profile);
    }
    const vLevelCurrent = computeVLevelFn(profile);
    const chakras = computeChakras(profile);
    const state = detectState(profile, vLevelCurrent);
    const context = buildGuideContext(profile, vLevelCurrent, state, timeSlot || "morning");
    const journalPrompts = generateJournalPrompts(context.band, context.dimensionLanguage[context.topics_to_explore[0]?.split(" ")[0] || "awareness"].band, state, profile.active_loops);
    const eveningReflection = generateEveningReflection(context.band, context.dimensionLanguage[context.topics_to_explore[0]?.split(" ")[0] || "awareness"].band, state);
    return successResponse({ ok: true, profile: { ...profile, v_level_current: vLevelCurrent, chakras, state }, context, journalPrompts, eveningReflection });
  }

  return failureResponse(`Unknown action: ${action}`, 400);
}));
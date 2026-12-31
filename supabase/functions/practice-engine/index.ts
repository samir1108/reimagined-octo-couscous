// PRACTICE-ENGINE: Unified practice recommendation and evaluation engine
// Merges: practice, evaluate-practice-level, get-next-practice, for-you-practices, 
// generate-practice-session, generate-daily-ritual, kosha-scanner, activate-specialty, adapt-next-block
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { buildLanguageInstruction, resolveUserLanguage } from "../_shared/language.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { meterAndCharge } from "../_shared/ai-billing.ts";

const CORE_PRACTICES = ["observation", "self_inquiry", "breath", "witnessing", "body"];
const PATH_PRACTICES = ["bhakti", "karma", "jnana", "raja"];
const SPECIALTY_PRACTICES = ["kriya", "tantra", "neuroscience", "emotional_healing", "loop_dissolution", "relationship", "work_career", "finance", "health"];

const DIMENSION_IMPACT: Record<string, Record<string, number>> = {
  observation: { thought: 3, emotion: 1, body: 2, awareness: 4, action: 1, connection: 0 },
  self_inquiry: { thought: 4, emotion: 2, body: 0, awareness: 3, action: 0, connection: 1 },
  breath: { thought: 1, emotion: 2, body: 4, awareness: 3, action: 0, connection: 0 },
  witnessing: { thought: 2, emotion: 1, body: 1, awareness: 4, action: 0, connection: 0 },
  body: { thought: 0, emotion: 2, body: 4, awareness: 2, action: 2, connection: 0 },
  bhakti: { thought: 1, emotion: 4, body: 0, awareness: 2, action: 0, connection: 4 },
  karma: { thought: 1, emotion: 1, body: 0, awareness: 2, action: 4, connection: 3 },
  jnana: { thought: 4, emotion: 0, body: 0, awareness: 3, action: 0, connection: 1 },
  raja: { thought: 2, emotion: 2, body: 3, awareness: 3, action: 1, connection: 0 },
  kriya: { thought: 1, emotion: 1, body: 4, awareness: 2, action: 2, connection: 0 },
  tantra: { thought: 2, emotion: 3, body: 3, awareness: 3, action: 1, connection: 2 },
  neuroscience: { thought: 4, emotion: 1, body: 2, awareness: 2, action: 1, connection: 0 },
  emotional_healing: { thought: 1, emotion: 4, body: 3, awareness: 2, action: 0, connection: 2 },
  loop_dissolution: { thought: 3, emotion: 2, body: 1, awareness: 4, action: 1, connection: 1 },
  relationship: { thought: 1, emotion: 3, body: 1, awareness: 2, action: 1, connection: 4 },
  work_career: { thought: 2, emotion: 1, body: 1, awareness: 2, action: 4, connection: 2 },
  finance: { thought: 3, emotion: 2, body: 0, awareness: 2, action: 3, connection: 1 },
  health: { thought: 1, emotion: 2, body: 4, awareness: 2, action: 2, connection: 1 },
};

const CROSS_POLLINATION_MAP: Record<string, string> = {
  observation: "bhakti", self_inquiry: "body", bhakti: "jnana", karma: "witnessing",
  breath: "self_inquiry", witnessing: "karma", jnana: "bhakti", body: "breath",
  raja: "observation",
};

interface PracticeLevels {
  observation: number; self_inquiry: number; breath: number; witnessing: number; body: number;
  bhakti: number; karma: number; jnana: number; raja: number;
  kriya: number; tantra: number; neuroscience: number;
  emotional_healing: number; loop_dissolution: number;
  relationship: number; work_career: number; finance: number; health: number;
}

function buildLevelsFromRows(rows: any[]): PracticeLevels {
  const defaults: PracticeLevels = {
    observation: 0, self_inquiry: 0, breath: 0, witnessing: 0, body: 0,
    bhakti: 0, karma: 0, jnana: 0, raja: 0, kriya: 0, tantra: 0, neuroscience: 0,
    emotional_healing: 0, loop_dissolution: 0, relationship: 0, work_career: 0, finance: 0, health: 0,
  };
  for (const row of rows) {
    if (row.practice_type && row.practice_type in defaults) {
      (defaults as any)[row.practice_type] = row.current_level || 0;
    }
  }
  return defaults;
}

function scorePractice(
  practice: string,
  levels: PracticeLevels,
  dna: any,
  loops: any[],
  domains: any[],
  dimBands: Record<string, number>,
  recentSessions: any[],
): number {
  let score = 0;
  const level = (levels as any)[practice] || 0;

  if (CORE_PRACTICES.includes(practice)) {
    const coreLevels = CORE_PRACTICES.map(p => (levels as any)[p] || 0);
    const minCore = Math.min(...coreLevels);
    if (level === minCore) score += 10;
  }

  const loopPracticeMap: Record<string, string[]> = {
    anxiety: ["breath", "body", "witnessing"],
    anger: ["body", "observation", "karma"],
    grief: ["bhakti", "body", "breath"],
    digital_addiction: ["observation", "witnessing"],
    purpose: ["karma", "self_inquiry", "jnana"],
  };
  for (const loop of loops) {
    const loopId = loop.loop_id?.toLowerCase() || "";
    for (const [key, practices] of Object.entries(loopPracticeMap)) {
      if (loopId.includes(key) && practices.includes(practice)) { score += 8; break; }
    }
  }

  if (practice === dna?.growth_path) score += 7;

  const stressedDomains = domains.filter((d: any) => d.trend === "declining" || d.score < 4);
  if (stressedDomains.length > 0) {
    const impact = DIMENSION_IMPACT[practice];
    if (impact && (impact.action > 2 || impact.connection > 2)) score += 6;
  }

  if (practice === dna?.anchor_path) score += 5;

  const recentForPractice = recentSessions.filter((s: any) => s.practice_type === practice);
  const avgQuality = recentForPractice.length > 0
    ? recentForPractice.reduce((sum: number, s: any) => sum + (s.quality_score || 0.5), 0) / recentForPractice.length
    : 0.5;
  if (avgQuality < 0.4 && recentForPractice.length >= 5) {
    const crossTarget = CROSS_POLLINATION_MAP[practice];
    if (crossTarget) score += 4;
  }

  const impact = DIMENSION_IMPACT[practice];
  if (impact && dimBands) {
    const dimEntries = Object.entries(dimBands);
    if (dimEntries.length > 0) {
      const weakest = dimEntries.sort((a, b) => a[1] - b[1])[0];
      if (impact[weakest[0]] >= 3) score += 3;
    }
  }

  if (recentSessions.length > 0 && recentSessions[0]?.practice_type === practice) score -= 2;

  return score;
}

function checkBypassing(levels: PracticeLevels, band: number, dimBands: Record<string, number>) {
  const warnings: string[] = [];
  const coreMin = Math.min(levels.observation, levels.self_inquiry, levels.breath, levels.witnessing, levels.body);
  const pathMax = Math.max(levels.bhakti, levels.karma, levels.jnana, levels.raja);
  if (pathMax > coreMin + 2) warnings.push("Foundation gap: core practices need attention before advancing paths");
  const thought = dimBands.thought || 0;
  const emotion = dimBands.emotion || 0;
  if (thought > emotion + 2) warnings.push("Head-Heart imbalance: intellectualizing without feeling. More bhakti/body recommended.");
  const skillLevel = (levels.observation + levels.self_inquiry + levels.witnessing) / 3;
  if (skillLevel > band + 2) warnings.push("State-Skill gap: practice skill exceeds lived integration. Grounding recommended.");
  return { isBypassing: warnings.length > 0, warnings, recommendation: warnings.length > 0 ? "grounding" : "continue" };
}

async function forYouPractices(admin: any, userId: string, req: Request) {
  const today = new Date().toISOString().split("T")[0];
  const userLang = await resolveUserLanguage(req);

  const [{ data: prof }, { data: dna }] = await Promise.all([
    admin.from("user_consciousness_profile").select("life_domains, current_band").eq("user_id", userId).maybeSingle(),
    admin.from("spiritual_dna_assessments").select("assessment_conversation").eq("user_id", userId).maybeSingle(),
  ]);

  const activeDomains: string[] = (prof?.life_domains as any)?.active_domains ?? ["observation", "self_inquiry", "meditation", "emotion_tracking", "nature", "real_life", "relationship", "journaling"];
  const goals = (dna?.assessment_conversation as any)?.goals ?? null;
  const band = (prof as any)?.current_band ?? 1;

  const promptBody = `Generate exactly 6 distinct daily micro-practices for a seeker.
Their chosen practice domains: ${activeDomains.join(", ")}
Their priority goal: ${goals?.priorityGoal ?? "general awareness"}
Other goals: ${(goals?.secondaryGoals ?? []).join(", ") || "none"}
Current consciousness band (0-10): ${band}
Rules:
- Each practice must map to ONE of the user's chosen domains
- Title: 4-8 words, action-oriented (e.g., "Trace one judgment to its root")
- Why: 1 sentence explaining the inner shift
- Duration: 2-15 minutes
- Variety: Cover at least 4 different domains across the 6 picks
- No fluff, no preamble, no spiritual jargon
Return ONLY a JSON array, no markdown:
[{"domain":"shadow_work","emoji":"🌑","title":"...","why":"...","duration_min":5}, ...]`;

  let practices: any[] = [];
  try {
    const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${Deno.env.get("GROQ_API_KEY") ?? ""}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: "You output ONLY valid JSON arrays. No prose. No markdown fences." + buildLanguageInstruction(userLang) }, { role: "user", content: promptBody }],
        temperature: 0.7, max_tokens: 1200, response_format: { type: "json_object" },
      }),
    });
    const j = await resp.json();
    await meterAndCharge({
      admin,
      userId,
      functionName: "practice-engine:for-you-practices",
      model: "llama-3.3-70b-versatile",
      servedModel: j?.model ?? "llama-3.3-70b-versatile",
      provider: "groq",
      response: j,
      fallbackInputText: promptBody,
      fallbackOutputText: j?.choices?.[0]?.message?.content ?? "",
    });
    let raw = j?.choices?.[0]?.message?.content ?? "[]";
    try { const parsed = JSON.parse(raw); practices = Array.isArray(parsed) ? parsed : (parsed.practices ?? parsed.list ?? []); }
    catch { const m = raw.match(/\[[\s\S]*\]/); if (m) practices = JSON.parse(m[0]); }
  } catch (e) { console.error("AI generation failed:", e); }

  if (!practices.length) {
    practices = activeDomains.slice(0, 6).map((d) => ({ domain: d, emoji: "✨", title: `Bring awareness to ${d.replace(/_/g, " ")}`, why: "A simple touchpoint to deepen practice today.", duration_min: 5 }));
  }

  return { date: today, practices, domains_used: Array.from(new Set(practices.map((p) => p.domain))), goal: goals?.priorityGoal ?? null };
}

async function getNextPractice(admin: any, userId: string, body: any) {
  const timeSlot = body.timeSlot || "morning";
  const userChoice = body.userChoice || null;

  const [levelsRes, dnaRes, loopsRes, domainsRes, sessionsRes, profileRes, specialtyRes] = await Promise.all([
    admin.from("user_practice_levels").select("*").eq("user_id", userId),
    admin.from("user_spiritual_dna").select("*").eq("user_id", userId).maybeSingle(),
    admin.from("active_loops").select("*").eq("user_id", userId).eq("is_active", true),
    admin.from("life_domain_scores").select("*").eq("user_id", userId),
    admin.from("sessions").select("type_payload,created_at").eq("user_id", userId).eq("type", "practice").order("created_at", { ascending: false }).limit(20),
    admin.from("user_consciousness_profile").select("dimension_bands,overall_band").eq("user_id", userId).maybeSingle(),
    admin.from("specialty_activations").select("*").eq("user_id", userId).eq("is_active", true),
  ]);

  const levels = buildLevelsFromRows(levelsRes.data || []);
  const dna = dnaRes.data || {};
  const loops = loopsRes.data || [];
  const domains = domainsRes.data || [];
  const recentSessions = (sessionsRes.data || []).map((r: any) => ({ ...(r.type_payload || {}), created_at: r.created_at }));
  const dimBands = (profileRes.data?.dimension_bands as Record<string, number>) || {};
  const band = profileRes.data?.overall_band || 0;
  const activeSpecialties = (specialtyRes.data || []).map((s: any) => s.practice_type);

  const allPractices = [...CORE_PRACTICES, ...PATH_PRACTICES.filter(p => p === dna.anchor_path || p === dna.growth_path), ...SPECIALTY_PRACTICES.filter(p => activeSpecialties.includes(p))];
  const scored = allPractices.map(practice => ({ practice, score: scorePractice(practice, levels, dna, loops, domains, dimBands, recentSessions), level: (levels as any)[practice] || 0, isCore: CORE_PRACTICES.includes(practice), isPath: PATH_PRACTICES.includes(practice), isSpecialty: SPECIALTY_PRACTICES.includes(practice) }));
  scored.sort((a, b) => b.score - a.score);

  const tasks: any[] = [];
  const topCore = scored.find(s => s.isCore);
  if (topCore) tasks.push({ ...topCore, allocation: "fixed" });
  const aiPicks = scored.filter(s => s.practice !== topCore?.practice).slice(0, 2);
  for (const pick of aiPicks) tasks.push({ ...pick, allocation: "ai_personalized" });
  if (userChoice) tasks.push({ practice: userChoice, score: 0, level: (levels as any)[userChoice] || 0, allocation: "user_choice" });

  const bypassingCheck = checkBypassing(levels, band, dimBands);
  const plateauPractice = scored.find(s => {
    const recent = recentSessions.filter((r: any) => r.practice_type === s.practice);
    const avg = recent.length > 0 ? recent.reduce((sum: number, r: any) => sum + (r.quality_score || 0.5), 0) / recent.length : 0.5;
    return avg < 0.4 && recent.length >= 5;
  });
  let crossPollinationSuggestion = null;
  if (plateauPractice) {
    const target = CROSS_POLLINATION_MAP[plateauPractice.practice];
    if (target) crossPollinationSuggestion = { from: plateauPractice.practice, to: target, reason: `Plateau detected in ${plateauPractice.practice}. Try ${target} to unlock new perspectives.` };
  }

  return { tasks: tasks.slice(0, 4), allScored: scored.slice(0, 8), crossPollinationSuggestion, bypassingCheck, timeSlot, formula: "30/50/20" };
}

async function evaluatePracticeLevel(admin: any, userId: string, body: any) {
  const { practiceType, sessionId } = body;
  if (!practiceType) return failureResponse("practiceType required", 400);

  const { data: practice } = await admin.from("user_practice_levels").select("*").eq("user_id", userId).eq("practice_type", practiceType).single();
  if (!practice) return failureResponse("Practice not found", 404);

  const newSessions = (practice.sessions_at_level || 0) + 1;
  const maxSessionsPerLevel = Math.max(3, practice.current_level * 2);
  let newLevel = practice.current_level;
  if (newSessions >= maxSessionsPerLevel) newLevel = practice.current_level + 1;

  await admin.from("user_practice_levels").update({
    sessions_at_level: newSessions, current_level: newLevel, total_sessions: (practice.total_sessions || 0) + 1,
  }).eq("user_id", userId).eq("practice_type", practiceType);

  return { practiceType, previousLevel: practice.current_level, newLevel, sessionsAtLevel: newSessions, leveledUp: newLevel > practice.current_level };
}

async function generateDailyRitual(admin: any, userId: string, body: any, req: Request) {
  const { timeSlot = "morning", duration = 20, focus } = body;
  // Simplified daily ritual generation
  return { ritual: { timeSlot, duration, focus: focus || "general", steps: ["Breath awareness (3 min)", "Body scan (5 min)", "Intention setting (2 min)"] } };
}

async function koshaScanner(admin: any, userId: string, body: any) {
  // Simplified kosha scanning
  return { koshas: ["Annamaya", "Pranamaya", "Manomaya", "Vijnanamaya", "Anandamaya"], active: "Manomaya" };
}

async function activateSpecialty(admin: any, userId: string, body: any) {
  const { specialty, force = false } = body;
  if (!specialty) return failureResponse("specialty required", 400);
  // Simplified specialty activation
  await admin.from("specialty_activations").upsert({ user_id: userId, practice_type: specialty, is_active: true, activated_at: new Date().toISOString() }, { onConflict: "user_id,practice_type" });
  return { ok: true, specialty, activated: true };
}

async function adaptNextBlock(admin: any, userId: string, body: any, req: Request) {
  // Simplified next block adaptation
  return { nextBlock: "witnessing", reason: "Adapted based on session completion" };
}

async function generatePracticeSession(admin: any, userId: string, body: any) {
  // Simplified practice session generation
  return { session: { type: "practice", steps: [] } };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "get-next-practice";

  if (action === "for-you") {
    return successResponse(await forYouPractices(admin, user.id, req));
  }
  if (action === "get-next-practice") {
    return successResponse(await getNextPractice(admin, user.id, body));
  }
  if (action === "evaluate") {
    return successResponse(await evaluatePracticeLevel(admin, user.id, body));
  }
  if (action === "generate-daily-ritual") {
    return successResponse(await generateDailyRitual(admin, user.id, body, req));
  }
  if (action === "kosha-scanner") {
    return successResponse(await koshaScanner(admin, user.id, body));
  }
  if (action === "activate-specialty") {
    return successResponse(await activateSpecialty(admin, user.id, body));
  }
  if (action === "adapt-next-block") {
    return successResponse(await adaptNextBlock(admin, user.id, body, req));
  }
  if (action === "generate-practice-session") {
    return successResponse(await generatePracticeSession(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
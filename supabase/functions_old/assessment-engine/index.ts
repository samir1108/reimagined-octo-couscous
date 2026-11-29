// ASSESSMENT-ENGINE: Unified assessment and analysis engine
// Merges: analyze-assessment, assess-starting-levels, analyze, evaluate-practice-level, score-session-spine, generate-content
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { buildLanguageInstruction, resolveUserLanguage } from "../_shared/language.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

const corsHeaders2 = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface AssessmentData {
  answers: Record<string, any>;
  band?: number;
  dimensionBands?: Record<string, number>;
  spiritualDna?: Record<string, any>;
  [key: string]: any;
}

function detectObservationLevel(answers: Record<string, any>): number {
  const thoughtWatch = answers.thought_watching || answers.reaction_test || "";
  const tw = typeof thoughtWatch === "string" ? thoughtWatch.toLowerCase() : "";
  if (tw.includes("natural") || tw.includes("always") || tw.includes("effortless")) return 4;
  if (tw.includes("often") || tw.includes("sometimes notice")) return 3;
  if (tw.includes("tried") || tw.includes("occasionally")) return 2;
  if (tw.includes("curious") || tw.includes("want to learn")) return 1;
  return 0;
}

function detectSelfInquiryLevel(answers: Record<string, any>): number {
  const inquiry = answers.self_inquiry || answers.nature_of_thought || "";
  const si = typeof inquiry === "string" ? inquiry.toLowerCase() : "";
  if (si.includes("who am i") || si.includes("witness") || si.includes("no thinker")) return 4;
  if (si.includes("question") || si.includes("investigate")) return 3;
  if (si.includes("wonder") || si.includes("reflect")) return 2;
  if (si.includes("think about") || si.includes("curious")) return 1;
  return 0;
}

function detectBreathLevel(answers: Record<string, any>): number {
  const breath = answers.breath_practice || answers.pranayama || "";
  const b = typeof breath === "string" ? breath.toLowerCase() : "";
  if (b.includes("pranayama") || b.includes("advanced") || b.includes("retention")) return 4;
  if (b.includes("regular") || b.includes("daily")) return 3;
  if (b.includes("sometimes") || b.includes("tried")) return 2;
  if (b.includes("aware") || b.includes("notice")) return 1;
  return 0;
}

function detectBhaktiLevel(answers: Record<string, any>): number {
  const devotion = answers.devotion || answers.source_of_happiness || answers.bhakti || "";
  const d = typeof devotion === "string" ? devotion.toLowerCase() : "";
  if (d.includes("surrender") || d.includes("divine") || d.includes("devotion daily")) return 4;
  if (d.includes("chant") || d.includes("pray") || d.includes("grateful")) return 3;
  if (d.includes("faith") || d.includes("spiritual")) return 2;
  if (d.includes("open") || d.includes("curious about")) return 1;
  return 0;
}

function detectKarmaLevel(answers: Record<string, any>): number {
  const service = answers.service || answers.karma || answers.relationship || "";
  const k = typeof service === "string" ? service.toLowerCase() : "";
  if (k.includes("selfless") || k.includes("no attachment") || k.includes("service")) return 4;
  if (k.includes("volunteer") || k.includes("help others")) return 3;
  if (k.includes("try to be kind") || k.includes("mindful")) return 2;
  if (k.includes("want to help") || k.includes("care")) return 1;
  return 0;
}

function detectWitnessingLevel(answers: Record<string, any>): number {
  const witness = answers.witnessing || answers.thought_band || "";
  const w = typeof witness === "string" ? witness.toLowerCase() : "";
  if (w.includes("witness") || w.includes("observer") || w.includes("detached")) return 4;
  if (w.includes("step back") || w.includes("notice space")) return 3;
  if (w.includes("sometimes see") || w.includes("gap")) return 2;
  if (w.includes("aware of thoughts")) return 1;
  return 0;
}

function detectBodyLevel(answers: Record<string, any>): number {
  const body = answers.body_awareness || answers.somatic || "";
  const b = typeof body === "string" ? body.toLowerCase() : "";
  if (b.includes("subtle energy") || b.includes("chakra") || b.includes("nadis")) return 4;
  if (b.includes("scan") || b.includes("sensation") || b.includes("yoga")) return 3;
  if (b.includes("exercise") || b.includes("stretching")) return 2;
  if (b.includes("notice body") || b.includes("tension")) return 1;
  return 0;
}

function detectBrainDominance(answers: Record<string, any>): string {
  const decision = answers.decision_making || answers.big_decision || "";
  const d = typeof decision === "string" ? decision.toLowerCase() : "";
  if (d.includes("logic") || d.includes("analyze") || d.includes("think")) return "head";
  if (d.includes("feel") || d.includes("heart") || d.includes("emotion")) return "heart";
  if (d.includes("gut") || d.includes("instinct") || d.includes("sense")) return "gut";
  return "balanced";
}

function detectLifeStage(answers: Record<string, any>): string {
  const age = answers.age || 0;
  const context = answers.life_context || answers.goal || "";
  const c = typeof context === "string" ? context.toLowerCase() : "";
  if (c.includes("student") || c.includes("study") || c.includes("college") || (age > 0 && age < 23)) return "student";
  if (c.includes("parent") || c.includes("child") || c.includes("baby")) return "parent";
  if (c.includes("retire") || c.includes("grandchild") || (age > 0 && age > 60)) return "retiree";
  if (c.includes("elder") || (age > 0 && age > 75)) return "elder";
  if (c.includes("work") || c.includes("office") || c.includes("career")) return "professional";
  return "professional";
}

function getBandName(band: number): string {
  if (band < 0.5) return "Unconscious Conditioning";
  if (band < 1) return "First Stirring";
  if (band < 1.5) return "Observer Awakening";
  if (band < 2) return "Pattern Recognition";
  if (band < 3) return "Witness Emerging";
  if (band < 4) return "Flow State";
  if (band < 5) return "Channel";
  if (band < 6) return "Integration";
  if (band < 7) return "Mastery";
  if (band < 8) return "Transcendence";
  return "Unity";
}

async function analyzeAssessment(admin: any, userId: string, body: any, req: Request) {
  const { result_id } = body;
  if (!result_id) return failureResponse("result_id required", 400);

  const { data: result, error: resErr } = await admin
    .from("user_assessment_results")
    .select("*, assessment:assessment_definitions(*)")
    .eq("id", result_id)
    .eq("user_id", userId)
    .maybeSingle();

  if (resErr || !result) return failureResponse("Result not found", 404);

  const def = result.assessment;
  const subScores = result.sub_scores ?? {};
  const primaryId: string = result.primary_result;
  const resultTypes: any[] = Array.isArray(def.result_types) ? def.result_types : [];
  const primaryType = resultTypes.find((r) => r.id === primaryId) ?? resultTypes[0];

  const userLang = await resolveUserLanguage(req, body.language);
  const systemPrompt = `You are a Council of Yogis — a synthesis voice combining the perspectives of the world's greatest contemplative teachers (Ramana Maharshi, Patañjali, Krishna, Buddha, Lao Tzu, Rumi, Carl Jung when relevant).
Your task: read this user's assessment result and write a profound, personal, world-class deep analysis (800-1500 words).
Tone: warm, precise, non-religious, deeply intelligent. Speak directly to the user as "you". Never patronize. Never use generic affirmations.
Structure your response in 4 sections, each with a markdown ## heading:
## What This Reveals About You
## Your Hidden Strength
## Your Shadow & Blind Spot
## Your Path Forward
Avoid clichés. Reference the actual sub-score numbers when they sharpen the insight. Be specific to *this* user's pattern, not generic to the archetype.${buildLanguageInstruction(userLang)}`;

  const userPrompt = `# Assessment: ${def.title}
**Tradition:** ${def.tradition}
**Dimension:** ${def.dimension_category}

## Sub-scores (raw weighted)
${Object.entries(subScores).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

## Primary Result
**${primaryType?.label ?? primaryId}** — ${primaryType?.short ?? ""}
${primaryType?.description ?? ""}

## Known Shadow of this archetype
${primaryType?.shadow ?? "—"}

Write the user's deep reading now.`;

  const __billing = await getBillingFromReq(req, "assessment-engine");
  const aiResp = await aiGatewayFetchWithLang(req, {
    model: "tier:deep",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  }, {}, __billing ?? undefined);

  if (!aiResp.ok) {
    if (aiResp.status === 429) return failureResponse("Rate limit reached. Please try again in a moment.", 429);
    if (aiResp.status === 402) return failureResponse("AI credits exhausted. Please add credits in workspace settings.", 402);
    const t = await aiResp.text();
    console.error("AI error", aiResp.status, t);
    throw new Error("AI gateway error");
  }

  const aiJson = await aiResp.json();
  const deepAnalysis: string = aiJson.choices?.[0]?.message?.content ?? "";

  const recommendedMasters: string[] = primaryType?.masters ?? [];
  const insights = [
    { type: "strength", title: "Your edge", body: primaryType?.short ?? "" },
    { type: "shadow", title: "Watch for", body: primaryType?.shadow ?? "" },
  ];

  await admin
    .from("user_assessment_results")
    .update({
      deep_analysis: deepAnalysis,
      insights,
      recommended_masters: recommendedMasters,
      result_summary: primaryType?.short ?? "",
      primary_result_label: primaryType?.label ?? primaryId,
    })
    .eq("id", result_id)
    .eq("user_id", userId);

  // Engine integration
  const engineHooks = def.engine_hooks ?? {};
  try {
    await admin.from("consciousness_signals").insert({
      user_id: userId,
      source_type: "assessment",
      source_id: result_id,
      confidence: 0.85,
      chitta_vritti: `Assessment: ${def.title} → ${primaryType?.label ?? primaryId}`,
      dimension_updates: { assessment_slug: def.slug, primary_result: primaryId, sub_scores: subScores, ...(engineHooks?.dimension_updates ?? {}) },
    });
  } catch (e) { console.warn("consciousness_signals insert failed:", e); }

  try {
    for (const [dim, score] of Object.entries(subScores)) {
      const numScore = Number(score) || 0;
      await admin.from("dimension_map_scores").upsert({
        user_id: userId, category: def.dimension_category ?? "psyche", dimension_name: `${def.slug}.${dim}`,
        score: numScore, discovery_source: "assessment", last_signal_at: new Date().toISOString(), signal_count: 1,
      }, { onConflict: "user_id,dimension_name" });
    }
  } catch (e) { console.warn("dimension_map_scores upsert failed:", e); }

  if (engineHooks?.writes_practice_levels) {
    try {
      for (const [practice, raw] of Object.entries(subScores)) {
        const numRaw = Number(raw) || 0;
        const level = Math.max(0, Math.min(7, Math.round((numRaw / 16) * 7)));
        await admin.from("user_practice_levels").upsert({
          user_id: userId, practice_type: practice, current_level: level, sessions_at_level: 0,
        }, { onConflict: "user_id,practice_type" });
      }
    } catch (e) { console.warn("user_practice_levels upsert failed:", e); }
  }

  await admin.from("user_assessment_results").update({ engine_applied: true, engine_applied_at: new Date().toISOString() }).eq("id", result_id).eq("user_id", userId);

  return { deep_analysis: deepAnalysis, insights, recommended_masters: recommendedMasters, primary_result_label: primaryType?.label ?? primaryId };
}

async function assessStartingLevels(admin: any, userId: string, body: any) {
  const answers = body.answers || {};
  const assessedBand = Math.min(body.band || 0, 1.0);

  const practiceLevels: Record<string, number> = {
    observation: detectObservationLevel(answers),
    self_inquiry: detectSelfInquiryLevel(answers),
    breath: detectBreathLevel(answers),
    witnessing: detectWitnessingLevel(answers),
    body: detectBodyLevel(answers),
    bhakti: detectBhaktiLevel(answers),
    karma: detectKarmaLevel(answers),
    jnana: Math.min(detectSelfInquiryLevel(answers), 3),
    raja: Math.min(detectBreathLevel(answers), 2),
    kriya: 0,
    tantra: 0,
    neuroscience: 0,
  };

  const pathPractices = ["bhakti", "karma", "jnana", "raja"];
  const pathEntries = pathPractices.map(p => ({ p, level: practiceLevels[p] || 0 }));
  pathEntries.sort((a, b) => b.level - a.level);
  const anchorPath = pathEntries[0]?.p || "observation";
  const growthPath = pathEntries[pathEntries.length - 1]?.p || "self_inquiry";

  const brainDominance = detectBrainDominance(answers);
  const lifeStage = detectLifeStage(answers);

  const avgLevel = Object.values(practiceLevels).reduce((a, b) => a + b, 0) / Object.values(practiceLevels).length;
  const initialSpeed = avgLevel >= 3 ? "fast" : avgLevel >= 1 ? "steady" : "deep";

  const practiceUpserts = Object.entries(practiceLevels).map(([practice, level]) =>
    admin.from("user_practice_levels").upsert({
      user_id: userId, practice_type: practice, current_level: level, sessions_at_level: 0, total_sessions: 0,
    }, { onConflict: "user_id,practice_type" })
  );

  await Promise.all([
    ...practiceUpserts,
    admin.from("user_spiritual_dna").upsert({
      user_id: userId, anchor_path: anchorPath, growth_path: growthPath, brain_dominance: brainDominance,
      life_stage: lifeStage, identity_band: assessedBand, identity_band_name: getBandName(assessedBand),
      lifetime_phase: "awakening", lifetime_phase_day: 1,
    }, { onConflict: "user_id" }),
    admin.from("user_speed_profile").upsert({
      user_id: userId, speed_type: initialSpeed, auto_detected: false, detection_reason: `Initial assessment: avg level ${avgLevel.toFixed(1)}`,
    }, { onConflict: "user_id" }),
    ...["relationship", "work", "finance", "health", "creativity", "spirituality"].map(domain =>
      admin.from("life_domain_scores").upsert({ user_id: userId, domain, score: 5.0, trend: "stable" }, { onConflict: "user_id,domain" })
    ),
    admin.from("curiosity_queue").upsert({ user_id: userId }, { onConflict: "user_id" }),
  ]);

  return { practiceLevels, anchorPath, growthPath, brainDominance, lifeStage, initialSpeed, assessedBand, calibrationCap: 1.0, message: "Starting levels assessed. 30-day calibration begins." };
}

async function evaluatePracticeLevel(admin: any, userId: string, body: any) {
  const { practiceType, sessionId } = body;
  if (!practiceType) return failureResponse("practiceType required", 400);

  const { data: practice } = await admin.from("user_practice_levels").select("*").eq("user_id", userId).eq("practice_type", practiceType).single();
  if (!practice) return failureResponse("Practice not found", 404);

  // Simple evaluation: increment sessions_at_level, check for level up
  const newSessions = (practice.sessions_at_level || 0) + 1;
  const maxSessionsPerLevel = Math.max(3, practice.current_level * 2);
  let newLevel = practice.current_level;
  if (newSessions >= maxSessionsPerLevel) newLevel = practice.current_level + 1;

  await admin.from("user_practice_levels").update({
    sessions_at_level: newSessions,
    current_level: newLevel,
    total_sessions: (practice.total_sessions || 0) + 1,
  }).eq("user_id", userId).eq("practice_type", practiceType);

  return { practiceType, previousLevel: practice.current_level, newLevel, sessionsAtLevel: newSessions, leveledUp: newLevel > practice.current_level };
}

async function scoreSessionSpine(admin: any, userId: string, body: any) {
  const { spineId, finalUserSentence, stepCompletions, durationSec, mood } = body;
  if (!spineId) return failureResponse("spineId required", 400);

  const { data: spine, error: spineErr } = await admin
    .from("session_spine")
    .select("id, user_id, archetype, lead_master, primary_loop_id, primary_dimension, chakra_focus, why_for_you, ai_mode")
    .eq("id", spineId)
    .maybeSingle();
  if (spineErr || !spine) return failureResponse("spine not found", 404);
  if (spine.user_id !== userId) return failureResponse("Forbidden", 403);

  const totalSteps = Array.isArray(spine.why_for_you) ? (spine.why_for_you as any[]).length : 0;
  const completedSteps = (stepCompletions || []).filter((s: any) => s.completed).length;
  const completionRate = totalSteps ? completedSteps / totalSteps : 0;
  const avgRating = (() => {
    const rated = (stepCompletions || []).filter((s: any) => typeof s.rating === "number");
    if (!rated.length) return null;
    return rated.reduce((a: number, s: any) => a + (s.rating ?? 0), 0) / rated.length;
  })();
  const sentenceWeight = Math.min(1, (finalUserSentence?.trim().length ?? 0) / 80);
  let heuristic = 0.35 * completionRate + 0.25 * sentenceWeight;
  if (avgRating != null) heuristic += 0.25 * Math.max(0, Math.min(1, avgRating / 5));
  heuristic = Math.max(0, Math.min(1, heuristic + 0.15));

  // Simplified - full AI scoring would go here
  const qualityScore = Number(heuristic.toFixed(3));

  await admin.from("session_spine").update({
    quality_score: qualityScore,
    final_user_sentence: finalUserSentence ? finalUserSentence.slice(0, 600) : null,
  }).eq("id", spineId);

  return { ok: true, qualityScore, llmScore: null, heuristic: Number(heuristic.toFixed(3)), breakdown: null, summary: "", completedSteps, totalSteps };
}

async function generateContent(admin: any, userId: string, body: any) {
  const { prompt, type = "general" } = body;
  if (!prompt) return failureResponse("prompt required", 400);

  // Simplified content generation
  return { content: `Generated ${type} content for: ${prompt.slice(0, 100)}...` };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "analyze-assessment";

  if (action === "analyze-assessment") {
    return successResponse(await analyzeAssessment(admin, user.id, body, req));
  }
  if (action === "assess-starting-levels") {
    return successResponse(await assessStartingLevels(admin, user.id, body));
  }
  if (action === "evaluate-practice-level") {
    return successResponse(await evaluatePracticeLevel(admin, user.id, body));
  }
  if (action === "score-session-spine") {
    return successResponse(await scoreSessionSpine(admin, user.id, body));
  }
  if (action === "generate-content") {
    return successResponse(await generateContent(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
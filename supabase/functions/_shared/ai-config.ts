// ============================================================
// Shared AI configuration
// Providers: Groq (free users), OpenRouter (premium), Gemini (fallback)
// ------------------------------------------------------------
// Tiered model selection:
//   TIER_NANO  → cheapest/fastest  (classification, tagging, simple extract)
//   TIER_FAST  → fast + cheap      (short generation, lightweight chat)
//   TIER_MAIN  → balanced default  (chat, generation, most edge fns)
//   TIER_DEEP  → strong reasoning  (analysis, multi-step, recommendations)
//   TIER_PRO   → top-tier          (graduation review, deep audits, master review)
//
// Callers pass either:
//   - a tier identifier ("tier:nano" | "tier:fast" | "tier:main" | "tier:deep" | "tier:pro")
//   - a legacy model id
//   - nothing → TIER_MAIN
// ============================================================

import { sanitizeForAI } from "./sanitize-input.ts";

export const GEMINI_GATEWAY_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
export const GROQ_GATEWAY_URL =
  "https://api.groq.com/openai/v1/chat/completions";
export const OPENROUTER_GATEWAY_URL =
  "https://openrouter.ai/api/v1/chat/completions";

export const AI_GATEWAY_URL = GROQ_GATEWAY_URL;

const PROVIDER_TIMEOUT_MS = 45_000;

export function getGeminiKey(): string | null {
  return Deno.env.get("GEMINI_API_KEY") || null;
}
export function getGroqKey(): string | null {
  return Deno.env.get("GROQ_API_KEY") || null;
}
export function getOpenRouterKey(): string | null {
  return Deno.env.get("OPENROUTER_API_KEY") || null;
}

export function getAIKey(): string {
  const k = getGroqKey() || getOpenRouterKey() || getGeminiKey();
  if (!k) throw new Error("No AI provider key configured (GROQ_API_KEY / OPENROUTER_API_KEY / GEMINI_API_KEY)");
  return k;
}

export type Tier = "nano" | "fast" | "main" | "deep" | "pro";

// Groq models for FREE users
const GROQ_BY_TIER: Record<Tier, string> = {
  nano: "openai/gpt-oss-120b",
  fast: "openai/gpt-oss-120b",
  main: "openai/gpt-oss-120b",
  deep: "openai/gpt-oss-120b",
  pro:  "openai/gpt-oss-120b",
};

// OpenRouter models for PREMIUM users (free/cheap models available)
const OPENROUTER_BY_TIER: Record<Tier, string> = {
  nano: "nvidia/nemotron-3-ultra-550b-a55b:free",
  fast: "nvidia/nemotron-3-ultra-550b-a55b:free",
  main: "nvidia/nemotron-3-ultra-550b-a55b:free",
  deep: "nvidia/nemotron-3-ultra-550b-a55b:free",
  pro:  "nvidia/nemotron-3-ultra-550b-a55b:free",
};

/**
 * OpenRouter retires and renames free models without warning, and a rejected
 * model id is a hard failure rather than a fallback. Keep a short ordered list
 * of currently-live free models so one stale id can never close the composer.
 * Free-only on purpose: a fallback must never bill the reader unexpectedly.
 */
const OPENROUTER_FALLBACK_MODELS = [
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3.5-super-vl:free",
];

// Gemini fallback models
const GEMINI_BY_TIER: Record<Tier, string> = {
  nano: "gemini-flash-lite-latest",
  fast: "gemini-flash-lite-latest",
  main: "gemini-flash-latest",
  deep: "gemini-2.5-pro",
  pro:  "gemini-2.5-pro",
};

const MODEL_TO_TIER: Record<string, Tier> = {
  "openai/gpt-oss-120b": "main",
  "openai/gpt-oss-20b": "fast",
  "llama-3.3-70b-versatile": "main",
  "llama-3.1-8b-instant": "nano",
  "nvidia/nemotron-3-ultra-550b-a55b:free": "main",
  "nvidia/nemotron-3-ultra-550b-a55b": "deep",
  "google/gemini-2.5-pro": "deep",
  "google/gemini-2.5-flash": "main",
  "google/gemini-2.5-flash-lite": "fast",
  "gemini-2.5-pro": "deep",
  "gemini-flash-latest": "main",
  "gemini-flash-lite-latest": "fast",
};

function resolveTier(input?: string | null): Tier {
  if (!input) return "main";
  if (input.startsWith("tier:")) {
    const t = input.slice(5) as Tier;
    return (["nano","fast","main","deep","pro"].includes(t) ? t : "main");
  }
  return MODEL_TO_TIER[input] ?? "main";
}

export function mapModel(input?: string | null): string {
  return GROQ_BY_TIER[resolveTier(input)];
}

export function pickModel(tier: Tier): string {
  return `tier:${tier}`;
}

export type AiMode = "fast" | "premium";

export interface BillingContext {
  admin: any;
  userId: string;
  functionName: string;
  aiMode?: AiMode;
  metadata?: Record<string, unknown>;
}

export async function aiGatewayFetchWithLang(
  req: Request,
  body: Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
  billing?: BillingContext,
): Promise<Response> {
  try {
    const { resolveUserLanguage, buildLanguageInstruction } = await import("./language.ts");
    const explicit = (body as any).userLanguage as string | undefined;
    const lang = await resolveUserLanguage(req, explicit);
    const instruction = buildLanguageInstruction(lang).trim();
    const messages = Array.isArray((body as any).messages) ? [...(body as any).messages] : [];
    if (instruction && messages.length > 0) {
      messages.unshift({ role: "system", content: instruction });
    }
    const newBody: Record<string, unknown> = { ...body, messages };
    delete (newBody as any).userLanguage;
    return aiGatewayFetch(newBody, extraHeaders, billing);
  } catch (e) {
    console.warn("[ai-config] language injection failed:", (e as Error).message);
    return aiGatewayFetch(body, extraHeaders, billing);
  }
}

export async function aiGatewayFetch(
  body: Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
  billing?: BillingContext,
): Promise<Response> {
  const geminiKey  = getGeminiKey();
  const groqKey    = getGroqKey();
  const orKey      = getOpenRouterKey();
  const inputModel = (body as any).model as string | undefined;
  const requestedTier = resolveTier(inputModel);
  const isStream = (body as any).stream === true;
  const aiMode: AiMode = billing?.aiMode ?? "fast";

  // Premium users get upgraded tier
  const tier: Tier =
    aiMode === "premium" && requestedTier === "main" ? "deep" : requestedTier;

  // Provider selection based on aiMode:
  // - fast (free users): Groq 120B → Gemini fallback
  // - premium users: OpenRouter Nemotron → Groq 120B → Gemini fallback
  const preferOpenRouter = aiMode === "premium" && orKey;
  const preferGemini = (tier === "deep" || tier === "pro") && geminiKey;
  const meterModel = `tier:${tier}`;

  // Sanitize user messages
  const messages = Array.isArray((body as any).messages) ? [...(body as any).messages] : [];
  const sanitizedMessages = messages.map((m: any) => ({
    ...m,
    content: m.role === "user" ? sanitizeForAI(m.content ?? "") : m.content,
  }));
  const sanitizedBody = { ...body, messages: sanitizedMessages };

  // Rate limit check
  if (billing?.admin && billing?.userId) {
    try {
      const { checkRateLimit } = await import("./rate-limit.ts");
      const rateResult = await checkRateLimit(
        billing.admin,
        billing.userId,
        { maxRequests: 30, windowMs: 60 * 1000, scope: "user" },
        billing.functionName,
      );
      if (!rateResult.allowed) {
        return new Response(
          JSON.stringify({
            error: "Rate limit exceeded. Please wait a moment before trying again.",
            retryAfter: Math.ceil((new Date(rateResult.resetAt).getTime() - Date.now()) / 1000),
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": String(Math.ceil((new Date(rateResult.resetAt).getTime() - Date.now()) / 1000)),
            },
          },
        );
      }
    } catch (e) {
      console.warn("[ai-config] rate limit check failed:", e);
    }
  }

  // Auto-meter helper
  async function maybeMeter(
    resp: Response,
    provider: "groq" | "gemini" | "openrouter",
    servedModel: string,
  ): Promise<Response> {
    if (!billing || isStream || !resp.ok) return resp;
    try {
      const clone = resp.clone();
      const json = await clone.json();
      const { meterAndCharge } = await import("./ai-billing.ts");
      const fallbackInputText = JSON.stringify((sanitizedBody as any).messages || "");
      const fallbackOutputText =
        json?.choices?.[0]?.message?.content ??
        json?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments ?? "";
      await meterAndCharge({
        admin: billing.admin,
        userId: billing.userId,
        functionName: billing.functionName,
        model: meterModel,
        response: json,
        fallbackInputText,
        fallbackOutputText: typeof fallbackOutputText === "string" ? fallbackOutputText : JSON.stringify(fallbackOutputText),
        provider,
        servedModel,
        metadata: { ...(billing.metadata || {}), ai_mode: aiMode },
      });
      return new Response(JSON.stringify(json), {
        status: resp.status,
        headers: resp.headers,
      });
    } catch (e) {
      console.warn(`[ai-config] auto-meter failed for ${billing.functionName}:`, (e as Error).message);
      return resp;
    }
  }

  // Provider selection logic
  type ProviderName = "groq" | "gemini" | "openrouter";
  const providers: Array<{ name: ProviderName; key: string; url: string; model: string }> = [];

  // Premium users: OpenRouter first (Nemotron free)
  if (preferOpenRouter) {
    providers.push({ name: "openrouter", key: orKey!, url: OPENROUTER_GATEWAY_URL, model: OPENROUTER_BY_TIER[tier] });
  }

  // Deep/pro tiers: Gemini first (frontier models)
  if (preferGemini) {
    providers.push({ name: "gemini", key: geminiKey!, url: GEMINI_GATEWAY_URL, model: GEMINI_BY_TIER[tier] });
  }

  // Groq as primary for free users, fallback for premium
  if (groqKey) {
    providers.push({ name: "groq", key: groqKey, url: GROQ_GATEWAY_URL, model: GROQ_BY_TIER[tier] });
  }

  // OpenRouter as a second opinion for free users: a single provider outage
  // (or a JSON-mode rejection) must not take the whole composer down.
  if (!preferOpenRouter && orKey) {
    providers.push({ name: "openrouter", key: orKey, url: OPENROUTER_GATEWAY_URL, model: OPENROUTER_BY_TIER[tier] });
  }

  // Gemini as fallback for non-deep tiers
  if (geminiKey && !preferGemini) {
    providers.push({ name: "gemini", key: geminiKey, url: GEMINI_GATEWAY_URL, model: GEMINI_BY_TIER[tier] });
  }

  const buildProviderBody = (
    provider: { name: ProviderName; model: string },
    withJsonMode: boolean,
    modelOverride?: string,
  ): Record<string, unknown> => {
    const remapped: Record<string, unknown> = { ...sanitizedBody, model: modelOverride ?? provider.model };
    // gpt-oss spends output budget on reasoning before it emits JSON. JSON mode
    // then rejects the empty generation (`json_validate_failed` with an empty
    // `failed_generation`), so pin reasoning effort and give it room to answer.
    if (provider.name === "groq" && /gpt-oss/i.test(provider.model)) {
      if (remapped.reasoning_effort === undefined) {
        remapped.reasoning_effort = tier === "nano" || tier === "fast" ? "low" : "medium";
      }
      if (remapped.max_completion_tokens === undefined) {
        remapped.max_completion_tokens = 6000;
      }
    }
    if (!withJsonMode) delete remapped.response_format;
    return remapped;
  };

  const postProvider = (
    provider: { key: string; url: string },
    requestBody: Record<string, unknown>,
  ) =>
    fetch(provider.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${provider.key}`,
        ...extraHeaders,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });

  let lastResponse: Response | null = null;
  for (const provider of providers) {
    const modelCandidates =
      provider.name === "openrouter"
        ? [provider.model, ...OPENROUTER_FALLBACK_MODELS.filter((m) => m !== provider.model)]
        : [provider.model];

    for (const model of modelCandidates) {
      try {
        let resp = await postProvider(provider, buildProviderBody(provider, true, model));
        let errText = resp.ok ? "" : await resp.clone().text().catch(() => "");
        // A JSON-mode rejection is a provider-side validation failure, not a
        // real answer: retry the same provider with the caller's own "return
        // only JSON" instruction and parse the text ourselves.
        if (!resp.ok && /json_validate_failed/i.test(errText)) {
          console.warn(`[ai-config] ${provider.name} rejected JSON mode; retrying without response_format`);
          resp = await postProvider(provider, buildProviderBody(provider, false, model));
          errText = resp.ok ? "" : await resp.clone().text().catch(() => "");
        }
        if (resp.ok) return await maybeMeter(resp, provider.name, model);
        lastResponse = resp;
        console.warn(
          `[ai-config] ${provider.name} ${resp.status} (model=${model}): ${errText.slice(0, 400)}`,
        );
        // A retired or unknown model id is a config failure, not an answer:
        // try the next live free model instead of closing the composer.
        if (/not a valid model ID|No endpoints found|model[_ ]not[_ ]found/i.test(errText)) continue;
        break;
      } catch (e) {
        console.warn(`[ai-config] ${provider.name} network error (model=${model}):`, (e as Error).message);
        break;
      }
    }
  }

  if (lastResponse) return lastResponse;

  throw new Error(
    "No AI provider available (GROQ_API_KEY / OPENROUTER_API_KEY / GEMINI_API_KEY all missing or failing)",
  );
}
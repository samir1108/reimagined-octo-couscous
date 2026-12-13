// ============================================================
// tts-speak — narration audio (Deepgram Aura → ElevenLabs → browser)
// ------------------------------------------------------------
// Many client paths fetch POST /functions/v1/tts-speak {text, voice} and
// expect audio/* bytes, falling back to browser SpeechSynthesis for anything
// else. The function did not exist in source (voice-audio carried a stub
// returning a fake example.com URL), so narration silently degraded to the
// browser voice everywhere.
//
// Contract:
//   POST { text, voice? }  (Bearer auth via middleware)
//   → 200 audio/mpeg bytes            (a provider spoke it)
//   → 200 {"ok":true,"fallback":"browser"}  (no provider configured/reachable;
//      clients already treat non-audio as "speak locally")
// ============================================================
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";

/** Guru/voice keys the clients send → Deepgram Aura-2 models. Default thalia. */
const AURA_MODELS: Array<[string, string]> = [
  ["thalia", "aura-2-thalia-en"],
  ["asteria", "aura-2-asteria-en"],
  ["luna", "aura-2-luna-en"],
  ["stella", "aura-2-stella-en"],
  ["helena", "aura-2-helena-en"],
];

function deepgramModel(voiceKey: string): string {
  const key = (voiceKey || "").toLowerCase();
  for (const [stem, model] of AURA_MODELS) {
    if (key.includes(stem)) return model;
  }
  return "aura-2-thalia-en";
}

async function deepgramSpeak(text: string, voiceKey: string): Promise<Uint8Array | null> {
  const key = Deno.env.get("DEEPGRAM_API_KEY");
  if (!key) return null;
  const model = deepgramModel(voiceKey);
  const res = await fetch(`https://api.deepgram.com/v1/speak?model=${encodeURIComponent(model)}`, {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) return null;
  return new Uint8Array(await res.arrayBuffer());
}

async function elevenLabsSpeak(text: string): Promise<Uint8Array | null> {
  const key = Deno.env.get("ELEVENLABS_API_KEY");
  if (!key) return null;
  // Premade voice default (Rachel); operators may override via env.
  const voiceId = Deno.env.get("ELEVENLABS_VOICE_ID") || "21m00Tcm4TlvDq8ikWAM6";
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": key,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
  });
  if (!res.ok) return null;
  return new Uint8Array(await res.arrayBuffer());
}

Deno.serve(withMiddleware(async (req) => {
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) return failureResponse("text required", 400);
  const voiceKey = typeof body.voice === "string" ? body.voice : "";

  const spoken = text.slice(0, 4000);
  const audio = (await deepgramSpeak(spoken, voiceKey)) ?? (await elevenLabsSpeak(spoken));
  if (!audio || audio.length === 0) {
    // Honest degradation: clients already speak locally on non-audio.
    return successResponse({ fallback: "browser" });
  }
  return new Response(audio, {
    headers: { "Content-Type": "audio/mpeg", "Content-Length": String(audio.length) },
  });
}));

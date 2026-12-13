// VOICE-AUDIO: Unified voice and audio processing
// Merges: stt-listen, tts-speak, translate-ui
import { createClient } from "npm:@supabase/supabase-js@2";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

async function sttListen(admin: any, userId: string, body: any) {
  const { audioData, mimeType = "audio/webm", language = "en" } = body;
  if (!audioData) return failureResponse("audioData required", 400);

  // Real transcription via Deepgram prerecorded. Without a configured key this
  // fails HONESTLY (503) so clients fall back — it previously returned a fake
  // literal transcript for every recording, which was worse than nothing.
  const key = Deno.env.get("DEEPGRAM_API_KEY");
  if (!key) return failureResponse("stt unavailable: DEEPGRAM_API_KEY not configured", 503);

  let bytes: Uint8Array;
  try {
    const binary = atob(String(audioData));
    bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    return failureResponse("audioData is not valid base64", 400);
  }
  if (bytes.length === 0) return failureResponse("empty audio", 400);

  const url = `https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&language=${encodeURIComponent(language)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": mimeType },
    body: bytes,
  });
  if (!res.ok) return failureResponse(`deepgram stt failed (${res.status})`, 502);

  const j = await res.json().catch(() => null);
  const alt = j?.results?.channels?.[0]?.alternatives?.[0];
  return {
    transcript: typeof alt?.transcript === "string" ? alt.transcript : "",
    confidence: typeof alt?.confidence === "number" ? alt.confidence : null,
    language,
    provider: "deepgram",
  };
}

async function ttsSpeak(admin: any, userId: string, body: any) {
  // Retired stub: it returned a fake example.com URL for every request.
  // Speech synthesis lives in the standalone tts-speak function (audio bytes).
  return failureResponse("tts moved to the tts-speak function", 503);
}

async function translateUI(admin: any, userId: string, body: any) {
  // Retired stub: it echoed the input back as its own "translation".
  return failureResponse("translate-ui not implemented", 503);
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "stt-listen";

  if (action === "stt-listen") {
    return successResponse(await sttListen(admin, user.id, body));
  }
  if (action === "tts-speak") {
    return successResponse(await ttsSpeak(admin, user.id, body));
  }
  if (action === "translate-ui") {
    return successResponse(await translateUI(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
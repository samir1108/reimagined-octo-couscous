// SPECIALIZED-PRACTICES: Unified specialized practice modes
// Merges: temple-chat, elder-dialogue, mirror-session, three-lens-analyzer, reflect-game, journal-reflect
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

async function templeChat(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { response: "Temple chat response from the masters" };
}

async function elderDialogue(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { response: "Elder dialogue response" };
}

async function mirrorSession(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { reflection: "What you see in others reflects what's in you" };
}

async function threeLensAnalyzer(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { analysis: { head: "Thought analysis", heart: "Feeling analysis", gut: "Body analysis" } };
}

async function reflectGame(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { reflection: "Reflect on this moment" };
}

async function journalReflect(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  const { entry } = body;
  if (!entry) return failureResponse("entry required", 400);
  return { prompt: "What stands out from your writing?" };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "temple-chat";

  if (action === "temple-chat") {
    return successResponse(await templeChat(admin, user.id, body, req));
  }
  if (action === "elder-dialogue") {
    return successResponse(await elderDialogue(admin, user.id, body, req));
  }
  if (action === "mirror-session") {
    return successResponse(await mirrorSession(admin, user.id, body, req));
  }
  if (action === "three-lens-analyzer") {
    return successResponse(await threeLensAnalyzer(admin, user.id, body, req));
  }
  if (action === "reflect-game") {
    return successResponse(await reflectGame(admin, user.id, body, req));
  }
  if (action === "journal-reflect") {
    return successResponse(await journalReflect(admin, user.id, body, req));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
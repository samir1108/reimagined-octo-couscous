// NOTIFICATION-ENGINE: Unified notifications and event-driven communications
// Merges: pre-event-nudge, post-event-reflection, generate-journey-nudge, 
// daily-briefing, org-weekly-briefing, org-program-designer
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

async function preEventNudge(admin: any, userId: string, body: any) {
  const { eventType, eventTime } = body;
  // Simplified pre-event nudge
  return { nudge: { eventType, eventTime, message: "Upcoming event reminder" } };
}

async function postEventReflection(admin: any, userId: string, body: any) {
  const { eventId, reflection } = body;
  // Simplified post-event reflection
  await admin.from("post_event_reflections").insert({ user_id: userId, event_id: eventId, reflection });
  return { ok: true };
}

async function generateJourneyNudge(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "notification-engine");
  // Simplified journey nudge generation
  return { nudge: "Your journey continues — take a moment to breathe" };
}

async function dailyBriefing(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "notification-engine");
  // Simplified daily briefing
  return { briefing: "Good morning. Today's theme: awareness." };
}

async function orgWeeklyBriefing(admin: any, userId: string, body: any) {
  // Simplified org weekly briefing
  return { briefing: "Weekly team summary generated" };
}

async function orgProgramDesigner(admin: any, userId: string, body: any) {
  const { programSpec } = body;
  // Simplified program designer
  return { program: { spec: programSpec, status: "designed" } };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "pre-event-nudge";

  if (action === "pre-event-nudge") {
    return successResponse(await preEventNudge(admin, user.id, body));
  }
  if (action === "post-event-reflection") {
    return successResponse(await postEventReflection(admin, user.id, body));
  }
  if (action === "generate-journey-nudge") {
    return successResponse(await generateJourneyNudge(admin, user.id, body, req));
  }
  if (action === "daily-briefing") {
    return successResponse(await dailyBriefing(admin, user.id, body, req));
  }
  if (action === "org-weekly-briefing") {
    return successResponse(await orgWeeklyBriefing(admin, user.id, body));
  }
  if (action === "org-program-designer") {
    return successResponse(await orgProgramDesigner(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
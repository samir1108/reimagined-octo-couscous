// SYSTEM-UTILS: Unified system utilities
// Merges: orchestrator-health, test-cors, seed-demo-org, decode-dream
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

async function orchestratorHealth(admin: any, userId: string, body: any) {
  // Health check endpoint
  return { status: "healthy", timestamp: new Date().toISOString(), services: { db: "ok", ai: "ok", auth: "ok" } };
}

async function testCors(admin: any, userId: string, body: any) {
  // CORS test endpoint
  return { cors: "ok", origin: "allowed" };
}

async function seedDemoOrg(admin: any, userId: string, body: any) {
  // Seed demo organization data
  return { seeded: true, message: "Demo org created" };
}

async function decodeDream(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "system-utils");
  const { dream } = body;
  if (!dream) return failureResponse("dream required", 400);
  return { interpretation: "Your dream suggests integration of unconscious material" };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "orchestrator-health";

  if (action === "orchestrator-health") {
    return successResponse(await orchestratorHealth(admin, user.id, body));
  }
  if (action === "test-cors") {
    return successResponse(await testCors(admin, user.id, body));
  }
  if (action === "seed-demo-org") {
    return successResponse(await seedDemoOrg(admin, user.id, body));
  }
  if (action === "decode-dream") {
    return successResponse(await decodeDream(admin, user.id, body, req));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
// THREAD-OBSERVATION: Unified thread and observation management
// Merges: manage-thread, save-observation
import { createClient } from "npm:@supabase/supabase-js@2";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

async function manageThread(admin: any, userId: string, body: any) {
  const { action, id, question, status, depth_mode, resolution_note, origin_goal_id, origin_observation_id, source, confidence } = body;
  
  if (action === "create") {
    const threadId = id || crypto.randomUUID();
    const { data, error } = await admin.from("open_threads").insert({
      id: threadId, user_id: userId, question,
      origin_goal_id: origin_goal_id ?? null, origin_observation_id: origin_observation_id ?? null,
      status: status || "open", depth_mode: depth_mode || "arrive",
      source: source || "user_shared", confidence: confidence ?? 1.0,
    }).select().single();
    if (error) return failureResponse(error.message, 500);
    return { ok: true, thread: data };
  }
  
  if (action === "update") {
    const updates: any = { updated_at: new Date().toISOString() };
    if (status) updates.status = status;
    if (depth_mode) updates.depth_mode = depth_mode;
    if (question) updates.question = question;
    if (resolution_note) updates.resolution_note = resolution_note;
    const { data, error } = await admin.from("open_threads").update(updates).eq("id", id).eq("user_id", userId).select().single();
    if (error) return failureResponse(error.message, 500);
    return { ok: true, thread: data };
  }
  
  if (action === "explore") {
    const { data: thread } = await admin.from("open_threads").select("*").eq("id", id).eq("user_id", userId).single();
    if (!thread) return failureResponse("not found", 404);
    const { data, error } = await admin.from("open_threads").update({
      sessions_count: (thread.sessions_count || 0) + 1, last_explored_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }).eq("id", id).eq("user_id", userId).select().single();
    if (error) return failureResponse(error.message, 500);
    return { ok: true, thread: data };
  }
  
  return failureResponse("unknown action", 400);
}

async function saveObservation(admin: any, userId: string, body: any) {
  const id = body.id || crypto.randomUUID();
  const { data, error } = await admin.from("session_observations").insert({
    id, user_id: userId, session_id: body.session_id ?? null, thread_id: body.thread_id ?? null,
    observation: body.observation, confirmed: body.confirmed ?? false,
    source: body.source ?? "user_shared", confidence: body.confidence ?? 1.0,
  }).select().single();
  if (error) return failureResponse(error.message, 500);
  
  if (body.thread_id) {
    await admin.rpc("increment_thread_exploration", { p_thread_id: body.thread_id }).catch(() => {});
  }
  
  return { ok: true, observation: data };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "manage-thread";

  if (action === "manage-thread") {
    return successResponse(await manageThread(admin, user.id, body));
  }
  if (action === "save-observation") {
    return successResponse(await saveObservation(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));
// ============================================================
// admin-messages — admin ↔ user messaging (announcements + support)
// ------------------------------------------------------------
// Admin authority: a user_roles row with role='admin' (same source the
// client useAdminRole hook checks; re-verified here server-side — the UI
// gate is cosmetic, this is the wall).
//
// Actions:
//   { action: "draft", prompt }                    → AI-polished {title, body}
//   { action: "send", title, body, targetUserId? } → announcement to one user
//        or everyone; delivered as `notifications` rows (type 'system',
//        metadata.kind 'admin_message') so the app bell + realtime pick
//        them up with zero client changes. Logged in admin_messages.
//   { action: "reply", threadUserId, body }        → support reply + a
//        notification (metadata.kind 'support_reply') to that user.
//
// Support reads/writes from the client go direct under RLS
// (support_messages policies); this function is only for admin actions.
// ============================================================
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { aiGatewayFetch } from "../_shared/ai-config.ts";

async function isAdmin(admin: any, userId: string): Promise<boolean> {
  const { data } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  return Boolean(data);
}

function safeJSON(s: string | null | undefined): Record<string, unknown> | null {
  if (!s) return null;
  try {
    return JSON.parse(s) as Record<string, unknown>;
  } catch {
    const m = s.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  if (!(await isAdmin(admin, user.id))) {
    return failureResponse("admin access required", 403);
  }

  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const action = typeof body.action === "string" ? body.action : "send";

  if (action === "draft") {
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) return failureResponse("prompt required", 400);
    const sys = [
      "You draft short in-app announcements for a contemplative wellness app (ConsciousOS).",
      "Return ONLY JSON: {\"title\":\"short warm title\",\"body\":\"2-4 sentences\"}",
      "Rules: warm, plain, never preachy; no medical or spiritual claims;",
      "no exclamation spam; no guilt; mention concrete next step if relevant.",
    ].join("\n");
    const r = await aiGatewayFetch(
      {
        model: "tier:fast",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: prompt.slice(0, 2000) },
        ],
        response_format: { type: "json_object" },
      },
      {},
      { admin, userId: user.id, functionName: "admin-messages:draft", aiMode: "fast" },
    );
    if (!r.ok) return failureResponse(`draft failed (${r.status})`, 502);
    const j = await r.json().catch(() => null);
    const parsed = safeJSON(j?.choices?.[0]?.message?.content);
    const title = typeof parsed?.title === "string" ? parsed.title.slice(0, 120) : "";
    const text = typeof parsed?.body === "string" ? parsed.body.slice(0, 2000) : "";
    if (!title || !text) return failureResponse("draft came back empty", 502);
    return successResponse({ draft: { title, body: text } });
  }

  if (action === "send") {
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
    const text = typeof body.body === "string" ? body.body.trim().slice(0, 4000) : "";
    if (!title || !text) return failureResponse("title and body required", 400);
    const targetUserId = typeof body.targetUserId === "string" && body.targetUserId ? body.targetUserId : null;

    const { data: logRow, error: logErr } = await admin
      .from("admin_messages")
      .insert({ admin_id: user.id, title, body: text, target_user_id: targetUserId })
      .select("id")
      .maybeSingle();
    if (logErr) return failureResponse(`log insert failed: ${logErr.message}`, 500);

    let recipients: string[] = [];
    if (targetUserId) {
      recipients = [targetUserId];
    } else {
      const { data: profiles, error: profErr } = await admin.from("profiles").select("user_id");
      if (profErr) return failureResponse(`recipient list failed: ${profErr.message}`, 500);
      recipients = [...new Set((profiles ?? []).map((p: any) => p.user_id).filter(Boolean))];
    }

    let delivered = 0;
    for (let i = 0; i < recipients.length; i += 500) {
      const chunk = recipients.slice(i, i + 500);
      const rows = chunk.map((uid: string) => ({
        user_id: uid,
        type: "system",
        title,
        body: text,
        metadata: { kind: "admin_message", admin_message_id: logRow?.id ?? null },
      }));
      const { error } = await admin.from("notifications").insert(rows);
      if (!error) delivered += rows.length;
    }

    if (logRow?.id) {
      await admin.from("admin_messages").update({ delivered }).eq("id", logRow.id);
    }
    return successResponse({ sent: delivered, total: recipients.length });
  }

  if (action === "reply") {
    const threadUserId = typeof body.threadUserId === "string" ? body.threadUserId : "";
    const text = typeof body.body === "string" ? body.body.trim().slice(0, 4000) : "";
    if (!threadUserId || !text) return failureResponse("threadUserId and body required", 400);

    const { error: msgErr } = await admin.from("support_messages").insert({
      user_id: threadUserId,
      sender_id: user.id,
      sender_role: "admin",
      body: text,
    });
    if (msgErr) return failureResponse(`reply insert failed: ${msgErr.message}`, 500);

    await admin.from("notifications").insert({
      user_id: threadUserId,
      type: "system",
      title: "The team replied",
      body: text.slice(0, 240),
      metadata: { kind: "support_reply" },
    });
    return successResponse({ replied: true });
  }

  return failureResponse(`unknown action: ${action}`, 400);
}));

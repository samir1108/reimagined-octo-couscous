// TEAM-CHAT: AI replies for the user <-> team support inbox, plus
// admin-only AI assist and thread summarisation.
//
// Actions:
//   { action: "reply",   threadId }  -> generate + store an AI reply (user thread)
//   { action: "assist",  threadId }  -> admin-only draft reply (not stored)
//   { action: "summary", threadId }  -> admin-only short thread summary (not stored)

import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";

const MAX_CONTEXT_MESSAGES = 18;
const MAX_MESSAGE_CHARS = 2000;

const APP_CONTEXT = `ConsciousOS (also called SatYug) is a self-awareness and inner-growth app.
Main areas a user sees:
- Home: today's theme, streaks, daily practice, quick start.
- Practice: guided practices and sessions (breathwork, meditation, self-inquiry, mantra, observation).
- Guide: an AI inner guide chat for reflection and personal questions.
- Journal and Analytics: writing and progress over time.
- Library / Explore / Knowledge: curated practices, programs, essays, and frameworks.
- Programs, Journeys and Games: structured multi-day paths and reflective games.
- Community / Temple / Bience: collective and ambient experiences.
- Credits: paid credits used by AI features, purchased in Settings > Credits & Payments.
- Settings: profile, language, AI mode, birth chart, daily rhythm, notifications, theme.
Common help topics: how to start a practice, where to find a feature, credits and payment questions,
changing language or AI mode, streaks, account and privacy, and reporting bugs or bad content.`;

const REPLY_RULES = `Rules:
- Be warm, direct and human. Plain language, no jargon, no marketing fluff.
- Keep answers short: normally 2-5 sentences. Use short numbered steps only when explaining where to tap.
- Only describe features that actually exist in this app. If you are not sure something exists, say so and offer to escalate.
- Never invent prices, refunds, timelines, or policies.
- You cannot perform account actions (refunds, deletions, plan changes, fixes). If the user needs one, say a human teammate will follow up in this same chat.
- Never ask for passwords, payment card numbers, or one-time codes.
- Do not give medical, legal, or financial advice. For emotional crisis, gently point to the in-app Guide and local emergency services.
- If the question is about the user's inner life rather than the app, answer kindly and briefly, and mention the Guide area if they want to go deeper.
- Never claim to be human. If asked, you are the AI assistant; the team also reads this thread.`;

type ChatRow = {
  sender_role: string;
  content: string;
};

function toChatMessages(rows: ChatRow[]) {
  return rows.slice(-MAX_CONTEXT_MESSAGES).map((row) => {
    if (row.sender_role === "user") {
      return { role: "user", content: row.content };
    }
    if (row.sender_role === "admin") {
      return { role: "assistant", content: `[Team member] ${row.content}` };
    }
    if (row.sender_role === "system") {
      return { role: "assistant", content: `[System note] ${row.content}` };
    }
    return { role: "assistant", content: row.content };
  });
}

function clamp(text: unknown): string {
  return String(text ?? "").trim().slice(0, MAX_MESSAGE_CHARS);
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const action = String(body.action ?? "reply");
  const threadId = String(body.threadId ?? "");

  if (!threadId) return failureResponse("threadId is required", 400);

  const { data: thread, error: threadError } = await admin
    .from("team_chat_threads")
    .select("id, user_id, subject, status, ai_enabled")
    .eq("id", threadId)
    .maybeSingle();

  if (threadError) return failureResponse("Could not load conversation", 500);
  if (!thread) return failureResponse("Conversation not found", 404);

  const { data: roleRow } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();
  const isAdmin = !!roleRow;

  const isOwner = thread.user_id === user.id;
  if (!isOwner && !isAdmin) return failureResponse("Forbidden", 403);

  const { data: rows, error: messagesError } = await admin
    .from("team_chat_messages")
    .select("sender_role, content, created_at")
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true })
    .limit(40);

  if (messagesError) return failureResponse("Could not load messages", 500);
  const history = (rows ?? []) as ChatRow[];

  const billing = (await getBillingFromReq(req, "team-chat")) ?? undefined;

  if (action === "assist" || action === "summary") {
    if (!isAdmin) return failureResponse("Forbidden", 403);
    if (history.length === 0) return failureResponse("Conversation is empty", 400);

    const transcript = history.slice(-MAX_CONTEXT_MESSAGES).map((row) => {
      const who = row.sender_role === "user" ? "User" : row.sender_role === "ai" ? "AI assistant" : "Team member";
      return `${who}: ${row.content}`;
    }).join("\n");

    if (action === "summary") {
      const resp = await aiGatewayFetchWithLang(req, {
        model: "tier:fast",
        temperature: 0.3,
        messages: [
          { role: "system", content: "You summarise customer-support conversations for an app team. Return only 2-3 plain sentences: what the user needs, what has already been answered, and the clear next action for the team." },
          { role: "user", content: `Subject: ${thread.subject}\n\n${transcript}` },
        ],
      }, {}, billing);
      if (!resp.ok) return failureResponse("AI gateway error", 502);
      const json = await resp.json();
      const summary = clamp(json?.choices?.[0]?.message?.content ?? "");
      if (!summary) return failureResponse("Empty summary", 502);
      return successResponse({ summary });
    }

    const resp = await aiGatewayFetchWithLang(req, {
      model: "tier:main",
      temperature: 0.6,
      messages: [
        { role: "system", content: `You are helping a human support teammate reply to a user of ConsciousOS.\nDraft the next reply from the team. Match the user's language. Be specific, warm and short (2-5 sentences). Do not promise refunds or account changes you cannot guarantee; if the user needs one, say the team will take care of it.\nDo not add placeholders like [name].\n${APP_CONTEXT}` },
        { role: "user", content: `Conversation subject: ${thread.subject}\n\n${transcript}\n\nWrite the reply the teammate should send now.` },
      ],
    }, {}, billing);
    if (!resp.ok) return failureResponse("AI gateway error", 502);
    const json = await resp.json();
    const suggestion = clamp(json?.choices?.[0]?.message?.content ?? "");
    if (!suggestion) return failureResponse("Empty suggestion", 502);
    return successResponse({ suggestion });
  }

  if (action !== "reply") return failureResponse(`Unknown action: ${action}`, 400);
  if (!isOwner) return failureResponse("Forbidden", 403);
  if (!thread.ai_enabled) return successResponse({ skipped: "ai_disabled" });
  if (thread.status === "closed") return successResponse({ skipped: "thread_closed" });
  if (history.length === 0) return successResponse({ skipped: "no_messages" });

  const chatMessages = toChatMessages(history);
  if (chatMessages[chatMessages.length - 1]?.role !== "user") {
    return successResponse({ skipped: "nothing_to_answer" });
  }

  const resp = await aiGatewayFetchWithLang(req, {
    model: "tier:main",
    temperature: 0.6,
    messages: [
      { role: "system", content: `You are the AI assistant inside ConsciousOS support chat. You answer questions about the app, help users get unstuck, and hand off to the human team when needed.\n${APP_CONTEXT}\n${REPLY_RULES}` },
      ...chatMessages,
    ],
  }, {}, billing);

  if (!resp.ok) {
    return failureResponse("AI gateway error", 502);
  }

  const json = await resp.json();
  const reply = clamp(json?.choices?.[0]?.message?.content ?? "");
  if (!reply) return failureResponse("Empty AI reply", 502);

  const { data: message, error: insertError } = await admin
    .from("team_chat_messages")
    .insert({
      thread_id: threadId,
      sender_id: null,
      sender_role: "ai",
      content: reply,
      metadata: {
        source: "team-chat",
        model: json?.model ?? "tier:main",
        tokens: json?.usage?.total_tokens ?? null,
      },
    })
    .select()
    .single();

  if (insertError) return failureResponse("Could not store AI reply", 500);

  return successResponse({ message });
}));

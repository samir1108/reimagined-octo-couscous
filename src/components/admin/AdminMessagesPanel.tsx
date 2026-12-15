/**
 * AdminMessagesPanel — OpsDashboard section for team↔user messaging.
 *
 * Compose announcements (everyone or one user), draft them with AI from a
 * rough prompt, and work the support inbox. Sending/replying goes through
 * the admin-messages edge function, which re-verifies the admin role
 * server-side and delivers notifications rows the app bell picks up.
 * Reading threads uses RLS (admin select via is_app_admin()).
 *
 * Self-gating: renders nothing for non-admins.
 */
import { useCallback, useEffect, useState } from "react";
import { Sparkles, Send, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/design-system";
import { supabase } from "@/lib/supabase";
import { useAdminRole } from "@/hooks/useAdminRole";

interface SupportMessage {
  id: number;
  user_id: string;
  sender_id: string;
  sender_role: "user" | "admin";
  body: string;
  read_by_admin_at: string | null;
  created_at: string;
}

interface ThreadSummary {
  userId: string;
  lastBody: string;
  lastAt: string;
  unread: number;
}

export function AdminMessagesPanel() {
  const { isAdmin } = useAdminRole();
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<"all" | "one">("all");
  const [targetUserId, setTargetUserId] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [openThread, setOpenThread] = useState<string | null>(null);
  const [threadMsgs, setThreadMsgs] = useState<SupportMessage[]>([]);
  const [replyBody, setReplyBody] = useState("");

  const loadThreads = useCallback(async () => {
    const { data } = await supabase
      .from("support_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    if (!data) return;
    const byUser = new Map<string, ThreadSummary>();
    for (const row of data as SupportMessage[]) {
      const existing = byUser.get(row.user_id);
      if (!existing) {
        byUser.set(row.user_id, {
          userId: row.user_id,
          lastBody: row.body,
          lastAt: row.created_at,
          unread: row.sender_role === "user" && !row.read_by_admin_at ? 1 : 0,
        });
      } else if (row.sender_role === "user" && !row.read_by_admin_at) {
        existing.unread += 1;
      }
    }
    setThreads([...byUser.values()]);
  }, []);

  useEffect(() => {
    if (isAdmin) void loadThreads();
  }, [isAdmin, loadThreads]);

  if (!isAdmin) return null;

  const invoke = async (payload: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke("admin-messages", { body: payload });
    if (error) throw error;
    return data as Record<string, any>;
  };

  async function draftWithAi() {
    if (!prompt.trim()) return;
    setBusy("draft");
    setNotice(null);
    try {
      const data = await invoke({ action: "draft", prompt });
      const d = data.draft as { title?: string; body?: string } | undefined;
      if (d?.title) setTitle(d.title);
      if (d?.body) setBody(d.body);
      setNotice("Draft ready — edit anything before sending.");
    } catch {
      setNotice("AI draft unavailable right now. Write it directly below.");
    }
    setBusy(null);
  }

  async function sendAnnouncement() {
    if (!title.trim() || !body.trim()) return;
    setBusy("send");
    setNotice(null);
    try {
      const data = await invoke({
        action: "send",
        title: title.trim(),
        body: body.trim(),
        ...(audience === "one" && targetUserId.trim() ? { targetUserId: targetUserId.trim() } : {}),
      });
      setNotice(`Sent to ${data.sent ?? 0} user${data.sent === 1 ? "" : "s"}.`);
      setTitle("");
      setBody("");
    } catch {
      setNotice("Send failed — check the details and try again.");
    }
    setBusy(null);
  }

  async function openThreadMessages(userId: string) {
    setOpenThread(userId);
    const { data } = await supabase
      .from("support_messages")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(200);
    if (data) setThreadMsgs(data as SupportMessage[]);
    await supabase
      .from("support_messages")
      .update({ read_by_admin_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("sender_role", "user")
      .is("read_by_admin_at", null);
    void loadThreads();
  }

  async function reply() {
    const text = replyBody.trim();
    if (!text || !openThread) return;
    setBusy("reply");
    try {
      await invoke({ action: "reply", threadUserId: openThread, body: text });
      setReplyBody("");
      await openThreadMessages(openThread);
    } catch {
      setNotice("Reply failed — try again.");
    }
    setBusy(null);
  }

  const inputCls =
    "w-full rounded-xl border border-border/40 bg-background/60 px-3 py-2 text-sm font-body text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none";

  return (
    <div className="mt-4 space-y-4">
      {/* Compose */}
      <section className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-3">
        <h2 className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
          <MessageCircle className="h-3.5 w-3.5 text-primary" /> Announce to users
        </h2>

        <div className="flex gap-2">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Rough idea — AI drafts it for you…"
            aria-label="Draft prompt"
            className={inputCls}
          />
          <Button
            onClick={() => void draftWithAi()}
            disabled={!prompt.trim() || busy === "draft"}
            size="sm"
            variant="outline"
            className="shrink-0 rounded-xl font-display text-xs"
          >
            {busy === "draft" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-1 h-3.5 w-3.5" />}
            Draft with AI
          </Button>
        </div>

        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Message title" className={inputCls} maxLength={160} />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Message… (shows in the user's notification bell)"
          aria-label="Message body"
          rows={4}
          className={`${inputCls} resize-none leading-relaxed`}
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-border/40 p-0.5" role="radiogroup" aria-label="Audience">
            {(["all", "one"] as const).map((a) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={audience === a}
                onClick={() => setAudience(a)}
                className={`rounded-full px-3 py-1 text-[11px] font-display transition-colors ${audience === a ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                {a === "all" ? "Everyone" : "One user"}
              </button>
            ))}
          </div>
          {audience === "one" && (
            <input
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              placeholder="User ID (uuid)"
              aria-label="Target user ID"
              className="flex-1 min-w-[180px] rounded-xl border border-border/40 bg-background/60 px-3 py-1.5 text-xs font-mono text-foreground focus:border-primary/40 focus:outline-none"
            />
          )}
          <Button
            onClick={() => void sendAnnouncement()}
            disabled={!title.trim() || !body.trim() || busy === "send" || (audience === "one" && !targetUserId.trim())}
            size="sm"
            className="ml-auto rounded-full font-display text-xs"
          >
            {busy === "send" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1 h-3.5 w-3.5" />}
            Send announcement
          </Button>
        </div>
        {notice && <p className="text-xs text-muted-foreground font-body">{notice}</p>}
      </section>

      {/* Support inbox */}
      <section className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-3">
        <h2 className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Support inbox</h2>
        {threads.length === 0 ? (
          <p className="text-sm text-muted-foreground">No support messages yet.</p>
        ) : (
          <div className="space-y-1.5">
            {threads.map((t) => (
              <button
                key={t.userId}
                type="button"
                onClick={() => void openThreadMessages(t.userId)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/40 ${openThread === t.userId ? "bg-muted/40" : ""}`}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-primary/40 font-mono" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-mono text-foreground/80">{t.userId}</span>
                  <span className="block truncate text-[0.72rem] text-muted-foreground font-body">{t.lastBody}</span>
                </span>
                {t.unread > 0 && (
                  <span className="shrink-0 rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-[10px] font-display">
                    {t.unread} new
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {openThread && (
          <div className="border-t border-border/30 pt-3 space-y-2">
            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {threadMsgs.map((m) => (
                <div key={m.id} className={`flex ${m.sender_role === "admin" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-[0.82rem] font-body leading-relaxed ${
                      m.sender_role === "admin"
                        ? "bg-primary/15 border border-primary/20 rounded-br-md"
                        : "bg-muted/40 border border-border/25 rounded-bl-md"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-end gap-2">
              <textarea
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                rows={2}
                placeholder="Reply to this user… (they get a notification)"
                aria-label="Reply to user"
                className={`${inputCls} resize-none`}
              />
              <Button
                onClick={() => void reply()}
                disabled={!replyBody.trim() || busy === "reply"}
                size="sm"
                className="h-10 shrink-0 rounded-xl font-display text-xs"
              >
                {busy === "reply" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

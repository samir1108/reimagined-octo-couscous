/**
 * SupportSettingsCard — "Talk to us" + team-messages setting.
 *
 * Two-way channel with the team:
 *  - Talk to us opens SupportSheet: the reader's own support thread
 *    (support_messages, RLS-own rows), realtime-appended.
 *  - Team messages toggle mutes admin announcements in the bell
 *    (localStorage pref; support replies always show — answers, not ads).
 */
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, Button } from "@/design-system";
import { supabase } from "@/lib/supabase";

export const ADMIN_MSG_PREF_KEY = "sat.admin-msg.enabled";

interface SupportMessage {
  id: number;
  user_id: string;
  sender_id: string;
  sender_role: "user" | "admin";
  body: string;
  created_at: string;
}

function SupportSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    (async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !alive) return;
      const { data } = await supabase
        .from("support_messages")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(200);
      if (alive && data) setMessages(data as SupportMessage[]);
      // Opening the thread acknowledges team replies.
      await supabase
        .from("support_messages")
        .update({ read_by_user_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("sender_role", "admin")
        .is("read_by_user_at", null);
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | undefined;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || cancelled) return;
      channel = supabase
        .channel(`support-thread-${user.id}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "support_messages", filter: `user_id=eq.${user.id}` },
          (payload) => {
            const row = payload.new as SupportMessage;
            if (row.sender_role === "admin") {
              void supabase
                .from("support_messages")
                .update({ read_by_user_at: new Date().toISOString() })
                .eq("id", row.id);
            }
            setMessages((m) => (m.some((x) => x.id === row.id) ? m : [...m, row]));
          },
        )
        .subscribe();
    })();
    return () => {
      cancelled = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function send() {
    const body = draft.trim();
    if (!body || sending) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setSending(true);
    const { data, error } = await supabase
      .from("support_messages")
      .insert({ user_id: user.id, sender_id: user.id, sender_role: "user", body })
      .select("*")
      .single();
    setSending(false);
    if (!error && data) {
      setMessages((m) => [...m, data as SupportMessage]);
      setDraft("");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-md bg-background/97 backdrop-blur-xl">
        <SheetHeader className="px-5 pt-5 pb-3 shrink-0">
          <SheetTitle className="font-display text-lg">Talk to the team</SheetTitle>
          <p className="text-[0.78rem] text-muted-foreground font-body leading-relaxed">
            Questions, feedback, anything about the app. We read every message — replies land in your notifications.
          </p>
        </SheetHeader>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-2 space-y-2.5">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : messages.length === 0 ? (
            <div className="py-14 text-center px-6">
              <MessageCircle className="h-8 w-8 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground font-body leading-relaxed">
                No messages yet. Say hello — bug reports, ideas and hard questions all welcome.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender_role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[0.85rem] font-body leading-relaxed ${
                    m.sender_role === "user"
                      ? "bg-primary/15 text-foreground border border-primary/20 rounded-br-md"
                      : "bg-card/70 text-foreground/90 border border-border/30 rounded-bl-md"
                  }`}
                >
                  {m.sender_role === "admin" && (
                    <p className="text-[0.58rem] uppercase tracking-[0.18em] text-primary/80 font-display mb-0.5">Team</p>
                  )}
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="shrink-0 border-t border-border/30 px-4 py-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              aria-label="Message the team"
              placeholder="Write to the team…"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              className="min-h-11 flex-1 resize-none rounded-2xl border border-border/30 bg-muted/20 px-3.5 py-2.5 text-sm font-body text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
            />
            <Button
              onClick={() => void send()}
              disabled={!draft.trim() || sending}
              size="sm"
              className="h-11 shrink-0 rounded-full px-4 font-display text-xs"
              aria-label="Send message"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SupportSettingsCard() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [enabled, setEnabled] = useState(() => localStorage.getItem(ADMIN_MSG_PREF_KEY) !== "0");

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem(ADMIN_MSG_PREF_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event("sat-admin-msg-pref"));
  };

  return (
    <section className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-4">
      <h2 className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Team</h2>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-display font-medium text-foreground">Talk to us</p>
          <p className="text-[0.72rem] text-muted-foreground font-body mt-0.5">
            Questions or feedback about the app — the team reads and replies here.
          </p>
        </div>
        <Button
          onClick={() => setSheetOpen(true)}
          size="sm"
          className="shrink-0 rounded-full font-display text-xs"
        >
          <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
          Message
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/30 pt-4">
        <div className="min-w-0">
          <p className="text-sm font-display font-medium text-foreground">Team messages</p>
          <p className="text-[0.72rem] text-muted-foreground font-body mt-0.5">
            Announcements from the team in your notifications. Replies to your messages always show.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Team messages"
          onClick={toggle}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${enabled ? "bg-primary" : "bg-muted"}`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-all ${enabled ? "left-[1.375rem]" : "left-0.5"}`}
          />
        </button>
      </div>

      <SupportSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Bot, Headset, Loader2, Send, Sparkles, StickyNote, UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  Badge, Button, Input, ScrollArea, Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, Switch, Textarea,
} from "@/design-system";
import { supabase } from "@/lib/supabase";
import {
  useAdminTeamThreads, useMarkTeamChatRead, useSendTeamMessage,
  useTeamChatAiAssist, useTeamChatLive, useTeamChatMessages,
  useUpdateTeamThread, type AdminTeamChatThread, type TeamChatMessage,
  type TeamChatPriority, type TeamChatStatus,
} from "@/hooks/useTeamChat";

const STATUS_OPTIONS: { value: TeamChatStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "assigned", label: "Assigned" },
  { value: "waiting", label: "Waiting on user" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS: { value: TeamChatPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const STATUS_TONE: Record<string, string> = {
  open: "bg-primary/10 text-primary",
  assigned: "bg-blue-500/10 text-blue-500",
  waiting: "bg-amber-500/10 text-amber-600",
  resolved: "bg-emerald-500/10 text-emerald-600",
  closed: "bg-muted text-muted-foreground",
};

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

function AdminMessage({ message }: { message: TeamChatMessage }) {
  const isUser = message.sender_role === "user";
  const isAi = message.sender_role === "ai";

  if (message.sender_role === "system") {
    return (
      <div className="flex justify-center py-1">
        <span className="rounded-full bg-muted/60 px-2.5 py-1 text-[10px] font-body uppercase tracking-wider text-muted-foreground">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex gap-2 ${isUser ? "justify-start" : "justify-end"}`}>
      <div className={`flex max-w-[80%] flex-col gap-1 ${isUser ? "items-start" : "items-end"}`}>
        <span className="px-1 text-[10px] font-display uppercase tracking-wider text-muted-foreground">
          {isUser ? "User" : isAi ? "AI assistant" : "Team"}
        </span>
        <div
          className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm font-body leading-relaxed ${
            isUser
              ? "rounded-bl-md border border-border/50 bg-muted/40 text-foreground"
              : isAi
                ? "rounded-br-md border border-primary/15 bg-primary/5 text-foreground"
                : "rounded-br-md bg-primary text-primary-foreground"
          }`}
        >
          {message.content}
        </div>
        <span className="px-1 text-[10px] text-muted-foreground/60">{timeAgo(message.created_at)}</span>
      </div>
    </div>
  );
}

export default function AdminSupport() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("thread");

  const { data: threads = [], isLoading } = useAdminTeamThreads("all");
  const selected = useMemo(
    () => threads.find((t) => t.id === selectedId) ?? null,
    [threads, selectedId],
  );
  const { data: messages = [], isLoading: messagesLoading } = useTeamChatMessages(selectedId);

  const sendMessage = useSendTeamMessage();
  const updateThread = useUpdateTeamThread();
  const markRead = useMarkTeamChatRead();
  const assist = useTeamChatAiAssist();

  useTeamChatLive(selectedId, "admin");

  const [statusFilter, setStatusFilter] = useState<TeamChatStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [aiNote, setAiNote] = useState<{ kind: "summary" | "assist"; text: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    if (selected && selected.unread_for_admin > 0) {
      markRead.mutate(selected.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, selected?.unread_for_admin]);

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: threads.length, open: 0, assigned: 0, waiting: 0, resolved: 0, closed: 0 };
    for (const thread of threads) base[thread.status] = (base[thread.status] ?? 0) + 1;
    return base;
  }, [threads]);

  const visibleThreads = useMemo(() => {
    const term = search.trim().toLowerCase();
    return threads.filter((thread) => {
      if (statusFilter !== "all" && thread.status !== statusFilter) return false;
      if (!term) return true;
      return (
        thread.subject.toLowerCase().includes(term) ||
        (thread.display_name ?? "").toLowerCase().includes(term) ||
        (thread.last_message_preview ?? "").toLowerCase().includes(term)
      );
    });
  }, [threads, statusFilter, search]);

  const patchSelected = (patch: Partial<AdminTeamChatThread>) => {
    if (!selected) return;
    updateThread.mutate({ threadId: selected.id, patch });
  };

  const assignToMe = async () => {
    if (!selected) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    updateThread.mutate({
      threadId: selected.id,
      patch: { assigned_admin_id: user.id, status: "assigned" },
    });
    toast.success("Conversation assigned to you");
  };

  const handleReply = async () => {
    if (!selected || !draft.trim() || sendMessage.isPending) return;
    const text = draft.trim();
    setDraft("");
    try {
      await sendMessage.mutateAsync({ threadId: selected.id, content: text, role: "admin" });
      if (selected.status === "open") {
        updateThread.mutate({ threadId: selected.id, patch: { status: "waiting" } });
      }
    } catch (error) {
      setDraft(text);
      toast.error("Reply not sent", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const runAssist = async () => {
    if (!selected) return;
    try {
      const result = await assist.mutateAsync({ threadId: selected.id, mode: "assist" });
      if (result.suggestion) {
        setDraft(result.suggestion);
        setAiNote({ kind: "assist", text: "AI drafted a reply. Review before sending." });
      }
    } catch (error) {
      toast.error("AI assist failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const runSummary = async () => {
    if (!selected) return;
    try {
      const result = await assist.mutateAsync({ threadId: selected.id, mode: "summary" });
      if (result.summary) {
        setAiNote({ kind: "summary", text: result.summary });
      }
    } catch (error) {
      toast.error("AI summary failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const openThread = (id: string) => {
    setAiNote(null);
    setDraft("");
    setSearchParams({ thread: id });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-1">Support Inbox</h2>
          <p className="text-sm text-muted-foreground">
            Every user conversation in one place — with AI assist and one-click replies.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(["open", "assigned", "waiting", "resolved"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(statusFilter === status ? "all" : status)}
              className={`rounded-full border px-3 py-1 text-xs font-display transition-colors ${
                statusFilter === status
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {STATUS_OPTIONS.find((s) => s.value === status)?.label}
              <span className="ml-1.5 font-mono text-[10px] opacity-70">{counts[status] ?? 0}</span>
            </button>
          ))}
          {statusFilter !== "all" && (
            <Button variant="ghost" size="sm" className="rounded-full text-xs" onClick={() => setStatusFilter("all")}>
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Inbox list */}
        <div className={`${selectedId ? "hidden lg:block" : "block"} space-y-3`}>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user or subject…"
            className="rounded-xl"
          />

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <ScrollArea className="h-[calc(100dvh-19rem)] min-h-[22rem]">
              {isLoading ? (
                <div className="space-y-2 p-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-20 animate-pulse rounded-lg bg-muted/40" />
                  ))}
                </div>
              ) : visibleThreads.length === 0 ? (
                <div className="p-8 text-center">
                  <Headset className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">No conversations here yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-border/60">
                  {visibleThreads.map((thread) => {
                    const active = thread.id === selectedId;
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        onClick={() => openThread(thread.id)}
                        className={`w-full p-3 text-left transition-colors hover:bg-muted/40 ${active ? "bg-primary/5" : ""}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-display font-semibold text-foreground">
                            {thread.display_name || "Seeker"}
                          </p>
                          <div className="flex items-center gap-1.5">
                            {thread.unread_for_admin > 0 && (
                              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-primary-foreground">
                                {thread.unread_for_admin}
                              </span>
                            )}
                            <span className="text-[10px] text-muted-foreground/60">{timeAgo(thread.last_message_at)}</span>
                          </div>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-foreground">{thread.subject}</p>
                        {thread.last_message_preview && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">{thread.last_message_preview}</p>
                        )}
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-display uppercase tracking-wide ${STATUS_TONE[thread.status]}`}>
                            {thread.status.replace("_", " ")}
                          </span>
                          {thread.priority !== "normal" && (
                            <Badge variant="outline" className="px-1.5 py-0 text-[9px]">
                              {thread.priority}
                            </Badge>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>

        {/* Conversation */}
        <div className={`${selectedId ? "block" : "hidden lg:block"}`}>
          {!selected ? (
            <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
              <Headset className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-medium text-foreground">Select a conversation</p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                You can read every user thread, reply as the team, and use AI to draft or summarise.
              </p>
            </div>
          ) : (
            <div className="flex h-[calc(100dvh-13rem)] min-h-[28rem] flex-col overflow-hidden rounded-xl border border-border bg-card">
              <div className="border-b border-border p-3">
                <div className="flex items-start gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 lg:hidden"
                    onClick={() => setSearchParams({})}
                    aria-label="Back to inbox"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{selected.subject}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {selected.display_name || "Seeker"} · opened {new Date(selected.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="h-8 shrink-0 rounded-lg text-xs" onClick={assignToMe}>
                    <UserCheck className="mr-1 h-3.5 w-3.5" />
                    Assign to me
                  </Button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Select value={selected.status} onValueChange={(value) => patchSelected({ status: value as TeamChatStatus })}>
                    <SelectTrigger className="h-8 w-[150px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selected.priority} onValueChange={(value) => patchSelected({ priority: value as TeamChatPriority })}>
                    <SelectTrigger className="h-8 w-[120px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="ml-auto flex items-center gap-2 rounded-lg bg-muted/40 px-2.5 py-1">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                    <span className="text-[11px] text-muted-foreground">AI</span>
                    <Switch
                      checked={selected.ai_enabled}
                      onCheckedChange={(next) => patchSelected({ ai_enabled: next })}
                      aria-label="Toggle AI replies"
                    />
                  </div>
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="space-y-3 p-3">
                  {messagesLoading && messages.length === 0 ? (
                    <div className="space-y-2">
                      {[1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-muted/40" />)}
                    </div>
                  ) : messages.length === 0 ? (
                    <p className="py-8 text-center text-xs text-muted-foreground">No messages yet.</p>
                  ) : (
                    messages.map((message) => <AdminMessage key={message.id} message={message} />)
                  )}
                  <div ref={bottomRef} />
                </div>
              </ScrollArea>

              {aiNote && (
                <div className="border-t border-border bg-primary/5 px-3 py-2">
                  <div className="flex items-start gap-2">
                    <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-display uppercase tracking-wider text-primary">
                        {aiNote.kind === "summary" ? "AI summary" : "AI assist"}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap text-xs text-foreground">{aiNote.text}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-6 px-1.5 text-[10px]" onClick={() => setAiNote(null)}>
                      Dismiss
                    </Button>
                  </div>
                </div>
              )}

              <div className="border-t border-border p-3">
                <div className="mb-2 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg text-[11px]"
                    onClick={runAssist}
                    disabled={assist.isPending}
                  >
                    {assist.isPending ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Sparkles className="mr-1 h-3 w-3" />}
                    AI draft
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg text-[11px]"
                    onClick={runSummary}
                    disabled={assist.isPending}
                  >
                    <StickyNote className="mr-1 h-3 w-3" />
                    Summarise
                  </Button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleReply();
                  }}
                  className="flex items-end gap-2"
                >
                  <Textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleReply();
                      }
                    }}
                    rows={2}
                    placeholder="Reply as the team…"
                    className="min-h-[52px] flex-1 resize-none rounded-xl text-sm"
                    disabled={sendMessage.isPending}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-xl"
                    disabled={!draft.trim() || sendMessage.isPending}
                    aria-label="Send reply"
                  >
                    {sendMessage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

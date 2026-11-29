import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft, Bot, CheckCircle2, Headset, MessageSquarePlus, RefreshCw,
  Send, Sparkles, User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  Button, Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, Input, ScrollArea, Switch, Textarea,
} from "@/design-system";
import {
  setTeamChatAiPreference, useAskAiReply,
  useCreateTeamThread, useMarkTeamChatRead, useMyTeamThreads,
  useSendTeamMessage, useTeamChatLive, useTeamChatMessages,
  useUpdateTeamThread, type TeamChatMessage, type TeamChatStatus,
  type TeamChatThread,
} from "@/hooks/useTeamChat";

const STATUS_LABEL: Record<TeamChatStatus, string> = {
  open: "Open",
  assigned: "Team on it",
  waiting: "Waiting on you",
  resolved: "Resolved",
  closed: "Closed",
};

const STATUS_TONE: Record<TeamChatStatus, string> = {
  open: "bg-primary/10 text-primary border-primary/20",
  assigned: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  waiting: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  closed: "bg-muted text-muted-foreground border-border",
};

const SUGGESTIONS = [
  "How do I start my first practice?",
  "How do credits work and how do I buy them?",
  "I found a bug — something is not working",
  "How do I change the app language?",
];

function relativeTime(iso: string) {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function MessageBubble({ message }: { message: TeamChatMessage }) {
  const isUser = message.sender_role === "user";
  const isAi = message.sender_role === "ai";
  const isSystem = message.sender_role === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center py-1">
        <span className="rounded-full bg-muted/50 px-3 py-1 text-[10px] font-body uppercase tracking-wider text-muted-foreground">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${isAi ? "bg-primary/15 text-primary" : "bg-blue-500/15 text-blue-500"}`}>
          {isAi ? <Bot className="h-4 w-4" /> : <Headset className="h-4 w-4" />}
        </div>
      )}
      <div className={`flex max-w-[82%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
        {!isUser && (
          <span className="px-1 text-[10px] font-display uppercase tracking-wider text-muted-foreground">
            {isAi ? "AI assistant" : "ConsciousOS team"}
          </span>
        )}
        <div
          className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm font-body leading-relaxed ${
            isUser
              ? "rounded-br-md bg-primary text-primary-foreground"
              : isAi
                ? "rounded-bl-md border border-primary/15 bg-primary/5 text-foreground"
                : "rounded-bl-md border border-border/50 bg-muted/40 text-foreground"
          }`}
        >
          {message.content}
        </div>
        <span className="px-1 text-[10px] text-muted-foreground/60">{relativeTime(message.created_at)}</span>
      </div>
      {isUser && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
          <UserIcon className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}

function ThreadRow({ thread, onSelect }: { thread: TeamChatThread; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full rounded-xl border border-border/40 bg-card/60 p-3 text-left transition-colors hover:border-primary/30 hover:bg-muted/40"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-display font-semibold text-foreground">{thread.subject}</p>
        {thread.unread_for_user > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
            {thread.unread_for_user}
          </span>
        )}
      </div>
      {thread.last_message_preview && (
        <p className="mt-1 line-clamp-2 text-xs font-body text-muted-foreground">{thread.last_message_preview}</p>
      )}
      <div className="mt-2 flex items-center gap-2">
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-display ${STATUS_TONE[thread.status]}`}>
          {STATUS_LABEL[thread.status]}
        </span>
        <span className="text-[10px] text-muted-foreground/60">{relativeTime(thread.last_message_at)}</span>
      </div>
    </button>
  );
}

export default function TeamChat() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get("thread");

  const { data: threads = [], isLoading: threadsLoading } = useMyTeamThreads();
  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) ?? null,
    [threads, activeId],
  );
  const { data: messages = [], isLoading: messagesLoading } = useTeamChatMessages(activeId);

  const createThread = useCreateTeamThread();
  const sendMessage = useSendTeamMessage();
  const askAi = useAskAiReply();
  const updateThread = useUpdateTeamThread();
  const markRead = useMarkTeamChatRead();

  useTeamChatLive(activeId, "user");

  const [draft, setDraft] = useState("");
  const [aiThinking, setAiThinking] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newBody, setNewBody] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, aiThinking]);

  useEffect(() => {
    if (activeThread && activeThread.unread_for_user > 0) {
      markRead.mutate(activeThread.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeThread?.id, activeThread?.unread_for_user]);

  const selectThread = (id: string | null) => {
    if (id) setSearchParams({ thread: id });
    else setSearchParams({});
  };

  const runAiReply = async (threadId: string) => {
    setAiThinking(true);
    try {
      const result = await askAi.mutateAsync(threadId);
      if (result?.skipped === "ai_disabled") {
        toast.message("AI is off for this chat", { description: "The team will reply here." });
      }
    } catch (error) {
      toast.error("The AI assistant could not reply", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setAiThinking(false);
    }
  };

  const handleSend = async (content?: string) => {
    const text = (content ?? draft).trim();
    if (!text || !activeId || sendMessage.isPending) return;

    setDraft("");
    try {
      await sendMessage.mutateAsync({ threadId: activeId, content: text });
      if (activeThread?.ai_enabled) {
        await runAiReply(activeId);
      }
    } catch (error) {
      toast.error("Message not sent", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setDraft(text);
    }
  };

  const handleCreate = async (subject: string, body: string) => {
    if (createThread.isPending) return;
    try {
      const thread = await createThread.mutateAsync({ subject, content: body });
      setNewOpen(false);
      setNewSubject("");
      setNewBody("");
      selectThread(thread.id);
      if (thread.ai_enabled && body.trim()) {
        await runAiReply(thread.id);
      }
    } catch (error) {
      toast.error("Could not start the conversation", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const toggleAi = (enabled: boolean) => {
    if (!activeId) return;
    setTeamChatAiPreference(enabled);
    updateThread.mutate({ threadId: activeId, patch: { ai_enabled: enabled } });
  };

  const toggleResolved = () => {
    if (!activeThread) return;
    updateThread.mutate({
      threadId: activeThread.id,
      patch: { status: activeThread.status === "resolved" || activeThread.status === "closed" ? "open" : "resolved" },
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-4 flex flex-wrap items-start justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-foreground md:text-3xl">
            Team & AI Support
          </h1>
          <p className="mt-1 text-sm font-body text-muted-foreground">
            Talk about anything in the app. The AI answers instantly, and the team can jump in.
          </p>
        </div>
        <Button
          onClick={() => setNewOpen(true)}
          className="rounded-xl font-display"
          size="sm"
        >
          <MessageSquarePlus className="mr-2 h-4 w-4" />
          New conversation
        </Button>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Conversation list */}
        <div className={`${activeId ? "hidden lg:block" : "block"} space-y-3`}>
          {threadsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-muted/40" />
              ))}
            </div>
          ) : threads.length === 0 ? (
            <div className="rounded-2xl border border-border/40 bg-card/50 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Headset className="h-5 w-5" />
              </div>
              <p className="text-sm font-display font-semibold text-foreground">No conversations yet</p>
              <p className="mt-1 text-xs font-body text-muted-foreground">
                Start one below and the AI assistant will reply right away. The team reads every thread.
              </p>
              <div className="mt-4 space-y-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleCreate(item, item)}
                    className="w-full rounded-lg border border-border/40 bg-background/40 px-3 py-2 text-left text-xs font-body text-foreground transition-colors hover:border-primary/30 hover:bg-primary/5"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            threads.map((thread) => (
              <ThreadRow key={thread.id} thread={thread} onSelect={() => selectThread(thread.id)} />
            ))
          )}
        </div>

        {/* Conversation */}
        <div className={`${activeId ? "block" : "hidden lg:block"} lg:col-auto`}>
          {!activeThread ? (
            <div className="flex h-[60vh] flex-col items-center justify-center rounded-2xl border border-border/40 bg-card/40 p-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="text-base font-display font-semibold text-foreground">Pick a conversation</p>
              <p className="mt-1 max-w-sm text-sm font-body text-muted-foreground">
                Or start a new one. Ask about features, credits, bugs, your account, or anything you want to understand better.
              </p>
            </div>
          ) : (
            <div className="flex h-[calc(100dvh-15rem)] min-h-[26rem] flex-col overflow-hidden rounded-2xl border border-border/40 bg-card/50">
              {/* Thread header */}
              <div className="border-b border-border/40 p-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 lg:hidden"
                    onClick={() => selectThread(null)}
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-display font-semibold text-foreground">
                        {activeThread.subject}
                      </p>
                      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-display ${STATUS_TONE[activeThread.status]}`}>
                        {STATUS_LABEL[activeThread.status]}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-body text-muted-foreground">
                      AI replies instantly · the team reviews everything
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleResolved}
                    className="shrink-0 rounded-lg text-xs"
                    title={activeThread.status === "resolved" ? "Reopen conversation" : "Mark as resolved"}
                  >
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                    {activeThread.status === "resolved" || activeThread.status === "closed" ? "Reopen" : "Resolve"}
                  </Button>
                </div>

                <div className="mt-2 flex items-center justify-between rounded-lg bg-muted/30 px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                    <span className="text-xs font-body text-muted-foreground">AI assistant in this chat</span>
                  </div>
                  <Switch
                    checked={activeThread.ai_enabled}
                    onCheckedChange={toggleAi}
                    aria-label="Toggle AI assistant"
                  />
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1">
                <div className="space-y-4 p-4">
                  {messagesLoading && messages.length === 0 ? (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="h-16 animate-pulse rounded-xl bg-muted/40" />
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="text-sm font-body text-muted-foreground">
                        This conversation is empty. Say what's on your mind.
                      </p>
                    </div>
                  ) : (
                    messages.map((message) => <MessageBubble key={message.id} message={message} />)
                  )}

                  {aiThinking && (
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="rounded-2xl rounded-bl-md border border-primary/15 bg-primary/5 px-4 py-2.5">
                        <span className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.2s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.1s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60" />
                          <span className="ml-1 text-xs font-body text-muted-foreground">AI is typing…</span>
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              </ScrollArea>

              {/* Composer */}
              <div className="border-t border-border/40 p-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSend();
                  }}
                  className="flex items-end gap-2"
                >
                  <Textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                    rows={1}
                    placeholder="Ask about the app, a bug, your account, anything…"
                    className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl"
                    disabled={sendMessage.isPending || aiThinking}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-xl"
                    disabled={!draft.trim() || sendMessage.isPending || aiThinking}
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
                {!activeThread.ai_enabled && (
                  <p className="mt-1.5 px-1 text-[10px] font-body text-muted-foreground">
                    AI is off for this chat. The team will reply when they can.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New conversation dialog */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Start a conversation</DialogTitle>
            <DialogDescription>
              Tell us what's going on. The AI assistant answers first; the team can take over any time.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-display text-muted-foreground" htmlFor="team-chat-subject">
                Subject
              </label>
              <Input
                id="team-chat-subject"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="e.g. Question about credits"
                maxLength={140}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-display text-muted-foreground" htmlFor="team-chat-body">
                Message
              </label>
              <Textarea
                id="team-chat-body"
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                rows={5}
                maxLength={2000}
                placeholder="Type anything — a question, a bug, an idea, or something you want help with."
                className="resize-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setNewSubject(s);
                    setNewBody(s);
                  }}
                  className="rounded-full border border-border/50 px-2.5 py-1 text-[10px] font-body text-muted-foreground hover:border-primary/30 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setNewOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={() => handleCreate(newSubject || "New conversation", newBody)}
              disabled={!newBody.trim() && !newSubject.trim()}
              className="rounded-xl"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${createThread.isPending ? "animate-spin" : "hidden"}`} />
              Start conversation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/**
 * PracticeRunner — Cinematic full-screen practice experience.
 * ─────────────────────────────────────────────────────────────
 * Opens when a user taps any practice. Looks like the Today/Temple flow:
 *   • Breathing orb timer (visual anchor + countdown)
 *   • Practice name + current level + step text
 *   • Live chat with a guru (via guru-practice-session edge fn)
 *   • Single close button (top-right)
 *
 * Pure presentation + edge-fn integration. No bottom sheets, no extra steps.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, Pause, Play, Loader2, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getPracticeById, type PracticeId } from "@/types/practices";
import { OversoulOrbEmbed } from "@/components/OversoulOrb";
import { getCurrentGateForSchedule } from "@/lib/timeSlots";

interface Props {
  practiceId: PracticeId;
  currentLevel: number;
  onClose: () => void;
  onComplete?: () => void | Promise<void>;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const DURATIONS = [60, 180, 300, 600, 900]; // 1m, 3m, 5m, 10m, 15m

const BREATH_PATTERNS: Record<string, { in: number; hold: number; out: number; holdOut?: number; label: string }> = {
  "p:breath-446-3m": { in: 4, hold: 4, out: 6, label: "4-4-6" },
  "p:breath-478-4m": { in: 4, hold: 7, out: 8, label: "4-7-8" },
  "p:breath-fire-3m": { in: 1, hold: 0, out: 1, label: "Breath of Fire" },
  "p:breath-box-1m": { in: 4, hold: 4, out: 4, holdOut: 4, label: "Box Breath" },
};

// Map a PracticeId → guru that best embodies it (used by guru-practice-session)
const PRACTICE_GURU: Record<string, string> = {
  observation: "krishnamurti",
  "self-inquiry": "ramana",
  breath: "sadhguru",
  witnessing: "ramana",
  body: "sadhguru",
  bhakti: "rumi",
  karma: "vivekananda",
  jnana: "krishnamurti",
  raja: "babaji",
  kriya: "sadhguru",
  tantra: "osho",
  neuroscience: "frankl",
};

/**
 * Minimal rich-text: **bold** segments become <strong>, everything else is
 * plain text nodes. Guru messages arrive with markdown markers; rendering
 * them literally ("**Sensory Observation**") was a visible bug.
 */
function renderRichText(text: string): ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function fmtClock(s: number) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

export default function PracticeRunner({ practiceId, currentLevel, onClose, onComplete }: Props) {
  const practice = getPracticeById(practiceId);
  const guruId = PRACTICE_GURU[practiceId] ?? "krishnamurti";

  const breathPattern = BREATH_PATTERNS[practiceId];

  // ── Resolve "active level" — the next one the seeker is working on
  const activeLevel = useMemo(() => {
    if (!practice) return null;
    const next = practice.levels.find((lv) => lv.level === Math.max(1, currentLevel + 1));
    return next ?? practice.levels[0];
  }, [practice, currentLevel]);

  const practiceSteps = useMemo(() => {
    if (!practice) return [];
    return practice.levels.slice(0, Math.max(1, currentLevel + 1)).map((lv) => `${lv.name}: ${lv.description}`);
  }, [practice, currentLevel]);

  // ── Timer
  const [duration, setDuration] = useState(300);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const intRef = useRef<number | null>(null);
  const completionReported = useRef(false);
  const welcomedRef = useRef(false);

  useEffect(() => {
    if (!running) {
      if (intRef.current) window.clearInterval(intRef.current);
      return;
    }
    intRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intRef.current) window.clearInterval(intRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (remaining !== 0 || completionReported.current || !onComplete) return;
    completionReported.current = true;
    void Promise.resolve(onComplete()).catch((error) => {
      console.error("Practice completed but its daily gate could not be marked", error);
    });
  }, [onComplete, remaining]);

  const setDur = (d: number) => {
    setDuration(d);
    setRemaining(d);
    setRunning(false);
  };

  const progress = 1 - remaining / Math.max(1, duration);

  // ── Chat
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Open with a guru greeting tailored to this practice
  useEffect(() => {
    if (!practice || !activeLevel) return;
    setMessages([
      {
        role: "assistant",
        content: `Welcome. We will sit together with **${activeLevel.name}** — ${activeLevel.description.toLowerCase()}. When you are ready, breathe with the orb. Tell me what you notice.`,
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending || !practice) return;
    const next: ChatMsg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    if (!textOverride) setInput("");
    setSending(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/guru-practice-session`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token ?? ""}`,
        },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
          guruId,
          practiceName: `${practice.label} · ${activeLevel?.name ?? ""}`,
          practiceSteps,
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error(`status ${resp.status}`);
      }

      // Stream SSE
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let assistant = "";
      setMessages((m) => [...m, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const ln of lines) {
          if (!ln.startsWith("data:")) continue;
          const payload = ln.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const j = JSON.parse(payload);
            const delta = j?.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              assistant += delta;
              setMessages((m) => {
                const copy = [...m];
                copy[copy.length - 1] = { role: "assistant", content: assistant };
                return copy;
              });
            }
          } catch {
            /* ignore */
          }
        }
      }
    } catch (e) {
      console.error("guru chat failed", e);
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "The line went quiet. Stay with the breath; ask again when ready." },
      ]);
    } finally {
      setSending(false);
    }
  };

  // First tap on the orb both starts the timer AND opens the conversation,
  // so the session feels alive immediately instead of waiting for the
  // reader to type something into a silent room.
  const toggleRun = () => {
    if (!running && !welcomedRef.current) {
      welcomedRef.current = true;
      void send("I'm ready.");
    }
    setRunning((r) => !r);
  };

  if (!practice) return null;

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[100] bg-background flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Cinematic backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-primary/5" />
        <div className="absolute -top-1/4 left-1/2 -translate-x-1/2 h-[140vw] w-[140vw] rounded-full bg-primary/[0.04] blur-3xl" />
      </div>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-5 pb-3">
        <div className="min-w-0">
          <p className="text-[10px] font-display tracking-[0.32em] uppercase text-primary/70">
            {practice.layer} · L{currentLevel + 1}
          </p>
          <h2 className="font-display text-lg text-foreground truncate">
            {practice.label} <span className="text-muted-foreground">· {activeLevel?.name}</span>
          </h2>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 h-10 w-10 rounded-full border border-border/40 bg-card/40 backdrop-blur flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close practice"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      {/* Orb + timer — the shared WebGL orb is the visual anchor; the timer
          and progress ring are DOM overlays on top of it (pointer-events
          none, so orb gestures reach the canvas). Tap toggles begin/pause. */}
      <section className="relative z-10 flex flex-col items-center pt-2 pb-4">
        <div className="relative aspect-square w-64 sm:w-80 lg:w-96 cursor-pointer">
          <OversoulOrbEmbed
            currentGate={getCurrentGateForSchedule(new Date())}
            onActivate={toggleRun}
            onHold={() => setRunning(false)}
            onTriple={() => {}}
          />
          {/* Progress ring */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="hsl(var(--border))"
              strokeOpacity={0.3}
              strokeWidth="0.5"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 48}
              animate={{ strokeDashoffset: 2 * Math.PI * 48 * (1 - progress) }}
              transition={{ duration: 0.8 }}
            />
          </svg>
          {/* Timer readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="font-display tabular-nums text-3xl sm:text-4xl text-foreground drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
              {fmtClock(remaining)}
            </div>
            <div className="mt-1 text-[10px] font-display tracking-[0.3em] uppercase text-primary flex items-center justify-center gap-1.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {running
                ? (breathPattern ? breathPattern.label.toLowerCase() : "breathe")
                : remaining === 0
                  ? "complete"
                  : "tap to begin"}
            </div>
          </div>
        </div>

        {/* Duration chips */}
        <div className="mt-5 flex gap-1.5">
          {DURATIONS.map((d) => (
            <button
              key={d}
              onClick={() => setDur(d)}
              className={`px-3 py-1 rounded-full text-[10px] font-display tracking-wider transition-colors ${
                duration === d
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-card/40 text-muted-foreground border border-border/30 hover:text-foreground"
              }`}
            >
              {d < 60 ? `${d}s` : `${Math.round(d / 60)}m`}
            </button>
          ))}
        </div>
      </section>

      {/* Chat */}
      <section
        ref={scrollRef}
        className="relative z-10 flex-1 overflow-y-auto px-4 pb-2 mx-auto w-full max-w-2xl space-y-3 flex flex-col justify-end"
      >
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm font-body leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary/15 text-foreground border border-primary/20"
                    : "bg-card/60 text-foreground/90 border border-border/30"
                }`}
              >
                {m.role === "assistant" && m.content ? renderRichText(m.content) : m.content || (sending && i === messages.length - 1 ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                ) : null)}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>

      {/* Completion — the flow actually ends somewhere */}
      <AnimatePresence>
        {remaining === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 px-4 pb-2"
          >
            <div className="mx-auto w-full max-w-2xl rounded-2xl border border-primary/25 bg-primary/[0.07] px-5 py-4 flex items-center gap-4">
              <span className="h-10 w-10 shrink-0 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                <Check className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-display font-semibold text-foreground">Practice complete</p>
                <p className="text-xs text-muted-foreground font-body truncate">
                  {practice.label} · {fmtClock(duration)} sat with. Carry it with you.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setDur(duration)}
                  className="px-4 py-2 rounded-full text-xs font-display border border-border/40 bg-card/50 text-foreground/80 hover:text-foreground transition-colors"
                >
                  Sit again
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-full text-xs font-display font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <footer className="relative z-10 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 border-t border-border/20 bg-background/80 backdrop-blur">
        <div className="mx-auto w-full max-w-2xl flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Share what you notice…"
            rows={1}
            className="flex-1 resize-none rounded-2xl bg-card/40 border border-border/30 px-4 py-2.5 text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 max-h-32"
          />
          <button
            onClick={() => void send()}
            disabled={!input.trim() || sending}
            className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground flex items-center justify-center disabled:opacity-40 transition-opacity"
            aria-label="Send"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </footer>
    </motion.div>,
    document.body,
  );
}

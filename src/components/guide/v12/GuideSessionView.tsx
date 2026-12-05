import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Layers, Loader2, Mic, MoonStar, Send, Square, Users, Volume2, VolumeX } from "lucide-react";
import type { GuideMasterLens, GuideMessage, GuideProgramContext, ModalitySpec, SessionPlan } from "@/lib/guide";
import { findGuestById } from "@/lib/guestMasterRoster";
import { useVoiceChat } from "@/hooks/useVoiceChat";
import { GuideMessageBlocks } from "@/components/guide/widgets/GuideMessageBlocks";
import type { WidgetResult } from "@/components/guide/widgets";
import { TypingDots } from "@/components/guide/TypingDots";
import ExplorationCanvas, { supportsCanvas } from "./ExplorationCanvas";

interface Props {
  title: string;
  sanskrit?: string;
  familyLabel: string;
  plan: SessionPlan;
  stepIndex: number;
  messages: GuideMessage[];
  streaming: boolean;
  crisis?: boolean;
  failed?: boolean;
  modality?: ModalitySpec | null;
  master?: GuideMasterLens | null;
  program?: GuideProgramContext | null;
  onSend: (text: string) => void;
  onChoose: (choice: string) => void;
  onRetry?: () => void;
  onPause: () => void;
  onFinish: () => void;
  onOpenSilence: () => void;
  onShareCanvas?: (text: string) => void;
  onChangeMaster?: () => void;
  onWidgetComplete?: (result: WidgetResult | null, raw: string) => void;
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * GUIDE SESSION — the chat-first exploration surface.
 * Deliberately not a chatbot: a quiet column of guidance, one question at a
 * time, with choice chips, silence, and an always-available exit.
 */
export default function GuideSessionView({
  title,
  sanskrit,
  familyLabel,
  plan,
  stepIndex,
  messages,
  streaming,
  crisis = false,
  failed = false,
  modality = null,
  master = null,
  program = null,
  onSend,
  onChoose,
  onRetry,
  onPause,
  onFinish,
  onOpenSilence,
  onShareCanvas,
  onChangeMaster,
  onWidgetComplete,
}: Props) {
  const [text, setText] = useState("");
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [widgetCompleted, setWidgetCompleted] = useState<Record<number, Set<string>>>({});
  const endRef = useRef<HTMLDivElement>(null);
  const spokenRef = useRef<string | null>(null);
  const voice = useVoiceChat();

  const handleWidgetEvent = (messageIdx: string | number, result: WidgetResult | null, raw: string) => {
    const idx = Number(messageIdx);
    setWidgetCompleted((prev) => {
      const next = { ...prev };
      const set = new Set(next[idx] ?? []);
      set.add(raw);
      next[idx] = set;
      return next;
    });
    if (!streaming) onWidgetComplete?.(result, raw);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streaming]);

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const choices = lastAssistant?.choices ?? [];
  const progress = Math.round(((stepIndex + 1) / Math.max(1, plan.steps.length)) * 100);

  function send() {
    const value = text.trim();
    if (!value || streaming) return;
    setText("");
    onSend(value);
  }

  async function toggleMic() {
    if (voice.isRecording) {
      const transcript = await voice.stopRecording();
      if (transcript?.trim()) {
        setText((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
      }
    } else {
      spokenRef.current = null;
      await voice.startRecording();
    }
  }

  // Spoken guidance (browser voice). Text is always the source of truth.
  useEffect(() => {
    if (!voice.voiceEnabled || streaming) return;
    const last = [...messages].reverse().find((m) => m.role === "assistant" && m.content.trim());
    if (!last || spokenRef.current === last.content) return;
    spokenRef.current = last.content;
    const clean = last.content
      .replace(/\[\[widget:[^\]]*\]\]/gi, "")
      .replace(/[*#_>`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (clean) void voice.speakText(clean);
  }, [messages, streaming, voice.voiceEnabled, voice.speakText]);

  return (
    <div className="relative mx-auto flex min-h-[calc(100dvh-7rem)] w-full max-w-3xl flex-col px-1 pb-44 pt-2 sm:pt-4">
      {/* Atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-22%] h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.08),transparent_62%)]" />
        {master?.accentColor && (
          <div
            className="absolute -right-32 top-[-18%] h-[30rem] w-[30rem] rounded-full opacity-50 blur-3xl"
            style={{
              background: `radial-gradient(circle, hsl(${master.accentColor} / 0.22), transparent 68%)`,
            }}
          />
        )}
      </div>

      {/* ── Session header ──────────────────────────────────────── */}
      <header className="sticky top-0 z-30 -mx-1 mb-4 bg-[linear-gradient(hsl(var(--background)/0.92),hsl(var(--background)/0.55)_75%,transparent)] px-1 pb-3 pt-1 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause and return"
            title="Pause — you can continue later"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {title}
            </h1>
            <p className="truncate text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/80">
              {familyLabel}
              {sanskrit ? ` · ${sanskrit}` : ""} · ~{plan.minutes} min
            </p>
          </div>
          {modality && supportsCanvas(modality.interaction) && onShareCanvas && (
            <button
              type="button"
              onClick={() => setCanvasOpen(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-border/40 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              title="Map this visually"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Map it</span>
            </button>
          )}
          <button
            type="button"
            onClick={onFinish}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-border/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Square className="h-3.5 w-3.5" />
            Finish
          </button>
        </div>
        {/* Progress — never by phase name; phases stay scaffolding, not content. */}
        {(master || program) && (
          <div className="mt-2 flex items-center gap-2">
            {master && (
              <button
                type="button"
                onClick={onChangeMaster}
                className="group flex min-w-0 items-center gap-2 rounded-full border border-border/30 bg-background/40 py-1 pl-1 pr-2.5 transition-colors hover:border-primary/35"
                title="Change the voice holding this exploration"
              >
                <MasterMark master={master} />
                <span className="min-w-0 truncate text-[0.68rem] text-muted-foreground">
                  <span className="text-foreground/85">{master.name}</span>
                  {master.tradition ? ` · ${master.tradition}` : ""}
                </span>
                {onChangeMaster && <Users className="h-3 w-3 shrink-0 text-muted-foreground/70 group-hover:text-primary" />}
              </button>
            )}
            {program && (
              <span className="ml-auto shrink-0 text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground/70">
                Day {program.day}/{program.totalDays}
              </span>
            )}
          </div>
        )}
        <div className="mt-2.5 flex items-center gap-2" aria-hidden>
          <div className="flex flex-1 gap-1">
            {plan.steps.map((s, i) => (
              <span
                key={s.id}
                className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
                  i < stepIndex ? "bg-primary/70" : i === stepIndex ? "bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.5)]" : "bg-border/40"
                }`}
              />
            ))}
          </div>
          <span className="text-[0.62rem] tabular-nums text-muted-foreground/70">{progress}%</span>
        </div>
      </header>

      {crisis && (
        <div className="mb-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm leading-relaxed text-foreground">
          <p className="font-medium">What you wrote matters, and it may be more than this space can hold.</p>
          <p className="mt-1 text-muted-foreground">
            If you are in danger or thinking about harming yourself, please reach out to someone you trust or a local
            crisis line now. Guide will stay here with you too.
          </p>
        </div>
      )}

      {failed && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-border/40 bg-card/40 px-4 py-3">
          <p className="text-[0.78rem] leading-relaxed text-muted-foreground">
            The thread slipped for a moment. Your words are safe.
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="shrink-0 rounded-full border border-primary/35 bg-primary/10 px-3 py-1.5 text-[0.72rem] text-primary transition-colors hover:bg-primary/20"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* ── Conversation ────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-7" role="log" aria-live="polite" aria-relevant="additions text">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => {
            const isLast = i === messages.length - 1;
            if (m.role === "user") {
              const isPracticeNote = m.content.startsWith("(practice complete)") || m.content.startsWith("(practice skipped)");
              if (isPracticeNote) {
                return (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mx-auto text-center text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground/60"
                  >
                    {m.content.replace(/^\((practice complete|practice skipped)\)\s*/, "") || "Practice skipped"}
                  </motion.p>
                );
              }
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease }}
                  className="flex justify-end"
                >
                  <p className="max-w-[86%] whitespace-pre-wrap rounded-[1.1rem] rounded-br-md bg-[hsl(var(--muted)/0.35)] px-4 py-2.5 font-body text-[0.9rem] leading-relaxed text-foreground/95">
                    {m.content}
                  </p>
                </motion.div>
              );
            }
            if (m.role === "assistant") {
              const showDots = streaming && isLast && !m.content;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease }}
                  className="flex justify-start"
                >
                  <div className="max-w-[92%] border-l-2 border-primary/30 pl-4">
                    {m.speakerId && (
                      <p className="mb-1 text-[0.62rem] uppercase tracking-[0.2em] text-primary/70">
                        {findGuestById(m.speakerId)?.name ?? "A guest voice"} speaks
                      </p>
                    )}
                    {m.content ? (
                      m.content.includes("[[widget:") ? (
                        <GuideMessageBlocks
                          content={m.content}
                          messageId={i}
                          completedRaws={widgetCompleted[i]}
                          onWidgetEvent={handleWidgetEvent}
                          isStreaming={streaming && isLast}
                        />
                      ) : (
                        <div className="prose prose-sm dark:prose-invert max-w-none font-sacred text-[1.02rem] leading-[1.9] text-foreground/95 prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-strong:text-primary prose-em:text-primary/80">
                          <ReactMarkdown>{m.content}</ReactMarkdown>
                        </div>
                      )
                    ) : showDots ? (
                      <TypingDots />
                    ) : null}
                  </div>
                </motion.div>
              );
            }
            return null;
          })}
          {streaming && !messages.some((m) => m.role === "assistant") && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              {master ? <MasterMark master={master} /> : null}
              <span className="text-[0.72rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                {master ? `${master.name} is sitting with you` : "Preparing the space"}
              </span>
              <TypingDots />
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      {/* ── Choice chips (choice-based exploration) ─────────────── */}
      <AnimatePresence>
        {choices.length > 0 && !streaming && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease }}
            className="fixed inset-x-0 bottom-[calc(9.5rem+env(safe-area-inset-bottom))] z-40 mx-auto w-full max-w-3xl px-4"
          >
            <div className="flex flex-wrap gap-2">
              {choices.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChoose(c)}
                  className="glass-1 rounded-full border border-primary/25 px-3.5 py-2 text-left text-[0.82rem] text-foreground/90 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary"
                >
                  {c}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Composer ────────────────────────────────────────────── */}
      <div className="fixed inset-x-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 mx-auto w-full max-w-3xl px-4 sm:bottom-[calc(5.75rem+env(safe-area-inset-bottom))]">
        <div className="glass-2 flex items-end gap-2 rounded-[1.3rem] border border-border/40 p-2 shadow-[var(--elev-3)]">
          <button
            type="button"
            onClick={onOpenSilence}
            aria-label="Guided silence"
            title="Guided silence — no words needed"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/40 hover:text-primary"
          >
            <MoonStar className="h-4 w-4" />
          </button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder={streaming ? "Listening…" : "Answer in your own words…"}
            aria-label="Your answer"
            className="max-h-32 min-h-[2.5rem] flex-1 resize-none bg-transparent px-2 py-2.5 font-body text-[0.92rem] leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void toggleMic()}
            aria-label={voice.isRecording ? "Stop listening" : "Speak instead"}
            aria-pressed={voice.isRecording}
            title={voice.isRecording ? "Stop and use what was heard" : "Speak instead"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted/40 ${
              voice.isRecording ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {voice.isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={voice.toggleVoice}
            aria-label={voice.voiceEnabled ? "Mute spoken guidance" : "Hear guidance aloud"}
            aria-pressed={voice.voiceEnabled}
            title={voice.voiceEnabled ? "Spoken guidance on" : "Hear guidance aloud"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted/40 ${
              voice.voiceEnabled ? "text-primary" : "text-muted-foreground/70 hover:text-foreground"
            }`}
          >
            {voice.voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={send}
            disabled={!text.trim() || streaming}
            aria-label="Send"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(160deg,hsl(var(--primary)/0.9),hsl(var(--primary)/0.65))] text-[hsl(var(--primary-foreground))] shadow-[0_0_18px_hsl(var(--primary)/0.25)] transition-all disabled:opacity-40 enabled:hover:scale-105"
          >
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-2 text-center text-[0.62rem] leading-relaxed text-muted-foreground/60">
          You can pause, skip a question, or finish at any time. Nothing is saved without your consent.
        </p>
      </div>

      <AnimatePresence>
        {canvasOpen && modality && onShareCanvas && (
          <ExplorationCanvas
            modality={modality}
            onClose={() => setCanvasOpen(false)}
            onShare={(note) => {
              setCanvasOpen(false);
              onShareCanvas(note);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MasterMark({ master }: { master: GuideMasterLens }) {
  if (master.image) {
    return (
      <img
        src={master.image}
        alt=""
        aria-hidden
        loading="lazy"
        className="h-6 w-6 shrink-0 rounded-full border border-primary/25 object-cover object-[center_22%]"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 font-display text-[0.6rem] text-primary"
    >
      {master.name.slice(0, 1)}
    </span>
  );
}
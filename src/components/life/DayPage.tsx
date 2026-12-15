/**
 * DayPage — one day, its own page (replaces the bottom sheet).
 *
 * Tapping a calendar day used to open a sheet that, on desktop, read as a
 * vast empty black void with the composer stranded at the bottom. This is
 * the rebuilt experience: a full-page takeover in the style of a chat
 * thread — the day's entries as a quiet timeline, a ChatGPT-like composer
 * pinned to the bottom, voice + mood + kind in one breath, and the AI-read
 * offer right where the moment lands.
 *
 * Remount per day (parent passes key={day}), so composer state never leaks
 * across days.
 */
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Mic, Square, PenLine, Plus, Loader2 } from "lucide-react";
import { Body, Button } from "@/design-system";
import { useLifeCapture } from "@/hooks/useLife";
import { useTranscribe } from "@/games/shell/useTranscribe";
import type { LifeEntryRow } from "@/lib/life/captureService";
import { AnalysisOffer } from "@/components/analysis/AnalysisOffer";

const KINDS = [
  { id: "thought", label: "Thought" },
  { id: "emotion", label: "Emotion" },
  { id: "text", label: "Free write" },
] as const;

const MOODS = ["calm", "happy", "anxious", "tired", "low", "grateful"] as const;

interface Props {
  /** ISO day (yyyy-mm-dd) this page is for. */
  day: string;
  entries: LifeEntryRow[];
  onBack: () => void;
}

export default function DayPage({ day, entries, onBack }: Props) {
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("text");
  const [mood, setMood] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ id: string; text: string } | null>(null);
  const voiceUsedRef = useRef(false);
  const capture = useLifeCapture();
  const transcribe = useTranscribe();

  const dateLabel = new Date(`${day}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const isToday = day === new Date().toISOString().slice(0, 10);

  async function toggleVoice() {
    if (transcribe.recording) {
      const result = await transcribe.stop();
      const spoken = result.transcript.trim();
      if (spoken) {
        voiceUsedRef.current = true;
        setDraft((d) => (d.trim() ? `${d.trimEnd()} ${spoken}` : spoken));
      }
      return;
    }
    await transcribe.start();
  }

  async function save() {
    const text = draft.trim();
    if (!text) return;
    const res = await capture.mutateAsync({
      content: text,
      kind,
      mood: mood ?? undefined,
      sourceChannel: voiceUsedRef.current ? "voice" : "text",
      createdAt: `${day}T12:00:00`,
    });
    setDraft("");
    setMood(null);
    voiceUsedRef.current = false;
    setSaved({ id: res.entry.id, text });
  }

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-2.5 py-1 text-[0.68rem] capitalize transition-colors ${
      active
        ? "border-primary/40 bg-primary/12 text-primary"
        : "border-border/25 text-muted-foreground/70 hover:border-primary/30 hover:text-foreground"
    }`;

  // Portal to body: inside the app shell's transformed stacking context a
  // fixed z-50 still loses to the app header/bottom-nav (both rendered
  // outside that context). Portaled at z-90 it truly takes over the screen.
  return createPortal(
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[90] overflow-y-auto bg-background text-foreground"
    >
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 sm:px-6">
        {/* Header */}
        <header className="flex items-center gap-3 pt-[max(1rem,env(safe-area-inset-top))] pb-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to calendar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border/30 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[0.62rem] uppercase tracking-[0.22em] text-primary/70 font-display">
              {isToday ? "Today" : "This day"}
            </p>
            <h1 className="font-display text-xl font-semibold truncate">{dateLabel}</h1>
          </div>
          <span className="ml-auto text-[0.7rem] text-muted-foreground/70 font-body shrink-0">
            {entries.length} {entries.length === 1 ? "capture" : "captures"}
          </span>
        </header>

        {/* Timeline */}
        <div className="flex-1 pb-6">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div
                aria-hidden
                className="h-24 w-24 rounded-full mb-5"
                style={{
                  background:
                    "radial-gradient(circle at 40% 35%, hsl(38 95% 70% / 0.35) 0%, hsl(38 95% 55% / 0.12) 55%, transparent 75%)",
                }}
              />
              <p className="text-sm text-muted-foreground font-body max-w-xs leading-relaxed">
                Nothing captured on this day yet. Say it like it was — type it, or speak it.
              </p>
            </div>
          ) : (
            <ol className="relative space-y-3 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-border/30">
              {entries.map((entry) => (
                <li key={entry.id} className="relative pl-6">
                  <span
                    aria-hidden
                    className="absolute left-0 top-4 h-[11px] w-[11px] rounded-full border-2 border-primary/50 bg-background"
                  />
                  <Link
                    to={`/app/journal/entry/${entry.id}`}
                    className="group block rounded-2xl border border-border/25 bg-background/35 p-4 transition-colors hover:border-primary/35"
                  >
                    <Body size="sm" className="font-body leading-relaxed text-foreground/90 line-clamp-4">
                      {entry.content}
                    </Body>
                    <Body size="sm" color="muted" className="font-body mt-2 text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground/60">
                      {entry.entry_kind} · {new Date(entry.created_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                    </Body>
                  </Link>
                </li>
              ))}
            </ol>
          )}

          {saved && (
            <div className="mt-4">
              <AnalysisOffer sourceType="journal" sourceId={saved.id} text={saved.text} />
            </div>
          )}
        </div>

        {/* Composer — pinned, ChatGPT-style */}
        <div className="sticky bottom-0 border-t border-border/25 bg-background/85 backdrop-blur-md -mx-4 px-4 sm:-mx-6 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <PenLine className="h-3 w-3 text-primary/55" />
            <span className="mr-1 text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground/55">what is here</span>
            {KINDS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setKind(option.id)}
                aria-pressed={kind === option.id}
                className={chip(kind === option.id)}
              >
                {option.label.toLowerCase()}
              </button>
            ))}
            <span className="mx-1 h-3 w-px bg-border/40" aria-hidden />
            {MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(mood === m ? null : m)}
                aria-pressed={mood === m}
                className={chip(mood === m)}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => void toggleVoice()}
              disabled={transcribe.transcribing}
              aria-label={transcribe.recording ? "Stop recording" : "Speak this entry"}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                transcribe.recording
                  ? "border-rose-400/50 bg-rose-500/15 text-rose-200 animate-pulse"
                  : "border-border/30 text-muted-foreground/80 hover:border-primary/35 hover:text-foreground"
              } disabled:opacity-50`}
            >
              {transcribe.transcribing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : transcribe.recording ? (
                <Square className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              aria-label={`Write for ${day}`}
              placeholder={transcribe.recording ? "Listening… speak now" : "What was happening within you on this day?"}
              className="min-h-11 flex-1 resize-none rounded-3xl border border-border/30 bg-muted/20 px-4 py-2.5 font-sacred text-[0.9rem] leading-relaxed text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
            />
            <Button
              onClick={() => void save()}
              disabled={!draft.trim() || capture.isPending}
              size="sm"
              className="h-11 shrink-0 rounded-full px-4 font-display text-[0.72rem]"
            >
              {capture.isPending ? "…" : (<><Plus className="mr-1 h-3.5 w-3.5" />Capture</>)}
            </Button>
          </div>
          {transcribe.recording && (
            <p className="mt-2 text-[0.68rem] text-rose-200/80 font-body animate-pulse">Listening… tap the mic again to stop</p>
          )}
          {capture.isError && (
            <Body size="sm" color="muted" className="font-body mt-2 leading-relaxed text-destructive">
              {(capture.error as Error)?.message ?? "Could not save. Try again."}
            </Body>
          )}
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}

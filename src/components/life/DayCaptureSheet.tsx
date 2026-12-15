/**
 * DayCaptureSheet — tap a calendar day, and the day opens.
 *
 * One place to put words to a day: write it, speak it, or both. Voice goes
 * through the same transcription path as guided reflections (useTranscribe →
 * voice-audio STT), and every save lands as a real back-dated journal entry
 * via captureService — which also folds the words into the Twin. Mood is a
 * single optional tag; entries already on the day stay listed above the
 * composer and open in the journal reader.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Mic, Square, PenLine, Plus, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/design-system";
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
  /** ISO day (yyyy-mm-dd) the sheet is for; null = closed. */
  day: string | null;
  entries: LifeEntryRow[];
  onOpenChange: (open: boolean) => void;
}

export default function DayCaptureSheet({ day, entries, onOpenChange }: Props) {
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("text");
  const [mood, setMood] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ id: string; text: string } | null>(null);
  const voiceUsedRef = useRef(false);

  // A new day starts a clean composer (and clears any stale offer).
  useEffect(() => {
    setDraft("");
    setMood(null);
    setSaved(null);
    voiceUsedRef.current = false;
  }, [day]);
  const capture = useLifeCapture();
  const transcribe = useTranscribe();

  const open = day !== null;
  const dateLabel = day
    ? new Date(`${day}T12:00:00`).toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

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
    if (!text || !day) return;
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
    // Ask while the moment is warm: offer the AI read for the entry just saved.
    setSaved({ id: res.entry.id, text });
  }

  const chip = (active: boolean) =>
    `rounded-full border px-2.5 py-1 text-[0.68rem] capitalize transition-colors ${
      active
        ? "border-primary/40 bg-primary/12 text-primary"
        : "border-border/25 text-muted-foreground/70 hover:border-primary/30 hover:text-foreground"
    }`;

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onOpenChange(false); }}>
      <SheetContent
        side="bottom"
        className="max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-background/97 backdrop-blur-xl border-border/40 p-0"
      >
        <SheetHeader className="px-5 pt-5 pb-3">
          <p className="text-[0.62rem] uppercase tracking-[0.22em] text-primary/70 font-display">This day</p>
          <SheetTitle className="font-display text-xl">{dateLabel}</SheetTitle>
        </SheetHeader>

        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4">
          {/* Already captured on this day */}
          {entries.length > 0 && (
            <div className="space-y-2">
              {entries.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/app/journal/entry/${entry.id}`}
                  onClick={() => onOpenChange(false)}
                  className="group block rounded-2xl border border-border/25 bg-background/35 p-3 transition-colors hover:border-primary/35"
                >
                  <Body size="sm" color="muted" className="line-clamp-3 font-body leading-relaxed">
                    {entry.content}
                  </Body>
                  <Body size="sm" color="muted" className="font-body mt-1 text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground/60">
                    {entry.entry_kind} · {new Date(entry.created_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                  </Body>
                </Link>
              ))}
            </div>
          )}

          {/* Composer */}
          <div className="rounded-2xl border border-border/30 bg-background/20 p-3">
            {/* Kind */}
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
            </div>

            {/* Mood */}
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground/55">mood</span>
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

            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={4}
              aria-label={day ? `Write for ${day}` : "Write for this day"}
              placeholder="What was happening within you on this day? Type, or tap the mic and speak…"
              className="w-full resize-none rounded-xl border border-border/25 bg-transparent px-2.5 py-2 font-sacred text-[0.88rem] leading-[1.8] text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void toggleVoice()}
                disabled={transcribe.transcribing}
                aria-label={transcribe.recording ? "Stop recording" : "Speak this entry"}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.7rem] font-display transition-colors ${
                  transcribe.recording
                    ? "border-rose-400/50 bg-rose-500/15 text-rose-200 animate-pulse"
                    : "border-border/30 text-muted-foreground/80 hover:border-primary/35 hover:text-foreground"
                } disabled:opacity-50`}
              >
                {transcribe.transcribing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : transcribe.recording ? (
                  <Square className="h-3.5 w-3.5" />
                ) : (
                  <Mic className="h-3.5 w-3.5" />
                )}
                {transcribe.recording ? "Listening… tap to stop" : transcribe.transcribing ? "Transcribing…" : "Speak it"}
              </button>
              <Button
                onClick={() => void save()}
                disabled={!draft.trim() || capture.isPending}
                size="sm"
                className="h-8 rounded-xl px-3 font-display text-[0.72rem]"
              >
                {capture.isPending ? "…" : (<><Plus className="mr-1 h-3 w-3" />Capture</>)}
              </Button>
            </div>

            {capture.isError && (
              <Body size="sm" color="muted" className="font-body mt-2 leading-relaxed text-destructive">
                {(capture.error as Error)?.message ?? "Could not save. Try again."}
              </Body>
            )}
          </div>

          {saved && (
            <AnalysisOffer sourceType="journal" sourceId={saved.id} text={saved.text} />
          )}

          {entries.length === 0 && (
            <p className="text-center text-[0.68rem] text-muted-foreground/60 font-body">
              Nothing captured on this day yet — the first words are welcome here.
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

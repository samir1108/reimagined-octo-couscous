// ============================================================
// LIFE V1 — Capture
// A single, quiet, immersive canvas. No categories before writing.
// The kind is an optional light hint that appears after you start.
// Voice, text, memory, dream, event, emotion, relationship, decision.
// ============================================================

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Loader2, Mic, Sparkles, Square, X } from "lucide-react";
import { Body, Button, Textarea } from "@/design-system";
import { useNavigate } from "react-router-dom";
import {
  useClearLifeDraft,
  useLifeCapture,
  useLifeConsent,
  useLifeDraft,
  useSaveLifeDraft,
} from "@/hooks/useLife";
import { useVoiceChat } from "@/hooks/useVoiceChat";
import { LIFE_CAPTURE_KINDS, type LifeCaptureKind } from "@/lib/life/types";
import { LifeShell } from "@/components/life/LifeShell";

const ease = [0.16, 1, 0.3, 1] as const;
const AUTOSAVE_MS = 1200;

export default function LifeCapture() {
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [kind, setKind] = useState<LifeCaptureKind>("text");
  const [kindPinned, setKindPinned] = useState(false);
  const [saved, setSaved] = useState<{ id: string; degraded: boolean; failed: boolean } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const savedContentRef = useRef("");

  const { data: draft } = useLifeDraft();
  const saveDraft = useSaveLifeDraft();
  const clearDraft = useClearLifeDraft();
  const capture = useLifeCapture();
  const { data: consent } = useLifeConsent();
  const schemaReady = consent?.schemaReady !== false;
  const voice = useVoiceChat();

  useEffect(() => {
    if (draft?.content) {
      setContent(draft.content);
      setKind(draft.kind ?? "text");
    }
    textareaRef.current?.focus();
  }, [draft]);

  // Autosave the draft so nothing is ever lost.
  useEffect(() => {
    if (!content.trim() || content === savedContentRef.current) return;
    const timer = setTimeout(() => {
      saveDraft.mutate({ content, kind });
      savedContentRef.current = content;
    }, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [content, kind, saveDraft]);

  function detectKind(text: string): LifeCaptureKind | null {
    const lower = text.toLowerCase();
    if (/\bi dreamed|dream(ed|t)?\b|i had a dream|in my dream/.test(lower)) return "dream";
    if (/\b(i remember|when i was|years ago|childhood|i used to)\b/.test(lower)) return "memory";
    if (/\b(he said|she said|they said|my (friend|mother|father|partner|wife|husband|brother|sister)|my boss)\b/.test(lower)) return "relationship";
    if (/\b(should i|decide|decision|choosing|choose|weighing|either .* or)\b/.test(lower)) return "decision";
    if (/\b(i feel|feeling|felt|angry|sad|anxious|afraid|lonely|ashamed|guilty|jealous|overwhelmed)\b/.test(lower)) return "emotion";
    if (/\b(today|yesterday|this morning|at work|we went|then i)\b/.test(lower)) return "event";
    if (/\b(i keep thinking|i thought|i wonder|what if|it struck me)\b/.test(lower)) return "thought";
    return null;
  }

  function handleChange(value: string) {
    setContent(value);
    if (!kindPinned && value.trim().length > 24) {
      const detected = detectKind(value);
      if (detected) setKind(detected);
    }
  }

  async function toggleVoice() {
    if (voice.isRecording) {
      const transcript = await voice.stopRecording();
      if (transcript?.trim()) {
        const next = `${content}${content && !content.endsWith("\n") ? "\n\n" : ""}${transcript.trim()}`;
        handleChange(next);
        setKind("voice");
        setKindPinned(true);
      }
    } else {
      await voice.startRecording();
    }
  }

  async function handleSave() {
    const text = content.trim();
    if (!text) return;
    const result = await capture.mutateAsync({
      content: text,
      kind,
      sourceChannel: kind === "voice" ? "voice" : "text",
    });
    await clearDraft.mutateAsync();
    savedContentRef.current = "";
    setSaved({ id: result.entry.id, degraded: result.degraded, failed: result.failed });
  }

  function handleReset() {
    setContent("");
    setKind("text");
    setKindPinned(false);
    setSaved(null);
    savedContentRef.current = "";
    textareaRef.current?.focus();
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const analysisDisabled = consent && consent.analysisEnabled === false;

  if (saved) {
    return (
      <LifeShell title="Captured" showNav={false}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="glass-1 rounded-3xl border border-primary/20 p-6 text-center"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/12">
            <Check className="h-6 w-6 text-primary" />
          </div>
          <h2 className="font-display text-xl font-semibold text-foreground">Held</h2>
          <Body size="sm" color="muted" className="mx-auto mt-2 max-w-sm font-body leading-relaxed">
            Your words are stored exactly as you wrote them.
            {saved.failed
              ? " The intelligence layer could not run right now — nothing is lost, you can run it from the entry."
              : saved.degraded
                ? " The intelligence layer could not run fully, so this is kept as a surface reading only."
                : " LIFE has read it through twelve lenses and pulled out what your own words support."}
          </Body>

          <div className="mx-auto mt-5 flex max-w-xs flex-col gap-2">
            <Button
              onClick={() => navigate(`/app/journal/entry/${saved.id}`)}
              className="h-11 w-full rounded-2xl font-display"
            >
              Open what emerged
            </Button>
            <Button variant="outline" onClick={handleReset} className="h-11 w-full rounded-2xl font-display">
              Capture something else
            </Button>
          </div>
        </motion.div>
      </LifeShell>
    );
  }

  return (
    <LifeShell title="Capture" eyebrow="Write, speak, notice" showNav={false}>
      <div className="relative">
        <button
          type="button"
          onClick={() => navigate("/app/journal")}
          aria-label="Back to Life"
          className="mb-3 flex items-center gap-1.5 text-[0.72rem] text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Life
        </button>

        <div className="glass-1 relative rounded-[1.5rem] border border-border/30 p-3">
          <Textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void handleSave();
              }
            }}
            placeholder="What is happening within you?
Start anywhere. There is no right way."
            className="min-h-[38vh] w-full resize-none border-0 bg-transparent px-2 py-2 font-sacred text-[0.98rem] leading-[1.85] text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-0 sm:min-h-[42vh]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/20 px-1 pt-2.5">
            <div className="flex items-center gap-2">
              {voice.isRecording ? (
                <button
                  type="button"
                  onClick={() => void toggleVoice()}
                  aria-label="Stop and use what was heard"
                  className="flex h-10 items-center gap-1.5 rounded-xl bg-primary/15 px-3 text-[0.74rem] text-primary"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void toggleVoice()}
                  aria-label="Speak instead"
                  title="Speak instead — your words become text"
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-border/30 px-3 text-[0.74rem] text-muted-foreground transition-colors hover:border-primary/35 hover:text-primary"
                >
                  <Mic className="h-3.5 w-3.5" />
                  Speak
                </button>
              )}
              <span className="text-[0.66rem] text-muted-foreground/70">
                {content.trim() ? `${wordCount} word${wordCount === 1 ? "" : "s"}` : "autosaving as you write"}
              </span>
            </div>

            <Button
              onClick={() => void handleSave()}
              disabled={!content.trim() || capture.isPending}
              className="h-10 rounded-xl px-4 font-display"
            >
              {capture.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  Reading…
                </>
              ) : (
                "Capture"
              )}
            </Button>
          </div>
        </div>

        {/* The kind is a hint you can change — never a required field. */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-primary/50" />
          <span className="mr-1 text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/60">
            {kindPinned ? "kind" : "life seems to read this as"}
          </span>
          {LIFE_CAPTURE_KINDS.filter((k) => k.id !== "voice").map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setKind(option.id);
                setKindPinned(true);
              }}
              aria-pressed={kind === option.id}
              title={option.hint}
              className={`rounded-full border px-2.5 py-1 text-[0.66rem] transition-colors ${
                kind === option.id
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border/25 text-muted-foreground/75 hover:border-primary/30 hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

{analysisDisabled && (
        <p className="mt-3 rounded-xl border border-border/25 bg-background/35 p-3 text-[0.72rem] leading-relaxed text-muted-foreground">
          Analysis is off in your LIFE privacy settings, so this capture is kept raw and never sent to the AI.
          You can turn it back on from Settings.
        </p>
      )}

      {!schemaReady && !analysisDisabled && (
        <div className="mt-3 rounded-xl border border-amber-300/25 bg-amber-300/8 p-3">
          <p className="text-[0.74rem] font-medium text-foreground">The LIFE intelligence layer is not connected yet.</p>
          <Body size="sm" color="muted" className="font-body mt-1 leading-relaxed">
            Your writing is saved safely either way. To enable the twelve analysts, the life discovery engine and the
            Life Map, apply the migration <span className="font-mono text-amber-200/90">20261202120000_life_v1.sql</span> and
            redeploy the <span className="font-mono text-amber-200/90">specialized-practices</span> function.
          </Body>
        </div>
      )}

        {capture.isError && (
          <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-destructive/35 bg-destructive/10 p-3">
            <div>
              <p className="text-[0.76rem] font-medium text-foreground">The capture did not save.</p>
              <Body size="sm" color="muted" className="font-body">
                {(capture.error as Error)?.message ?? "Try once more — nothing was lost."}
              </Body>
            </div>
            <Button size="sm" variant="outline" onClick={() => void handleSave()} className="shrink-0 rounded-xl text-[0.7rem]">
              Retry
            </Button>
          </div>
        )}

        {!content.trim() && (
          <div className="mt-5 space-y-1.5 text-center">
            <p className="font-sacred text-[0.82rem] italic leading-relaxed text-muted-foreground/75">
              One sentence is enough. A dream is enough. A single feeling is enough.
            </p>
            <p className="text-[0.68rem] text-muted-foreground/60">
              Your text is never rewritten, and every insight carries its evidence.
            </p>
          </div>
        )}
      </div>
    </LifeShell>
  );
}
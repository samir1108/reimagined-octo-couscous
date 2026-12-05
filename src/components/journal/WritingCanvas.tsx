// JOURNAL V12 — Writing Canvas
// Distraction-free, autosaving writing surface. Primary experience of the Journal.

import { useEffect, useRef, useState, useCallback } from "react";
import { PenLine, Loader2, Mic, MicOff, Sparkles } from "lucide-react";
import { useJournalDraft, useSaveJournalDraft, useClearJournalDraft } from "@/hooks/journal";
import { Button, Textarea } from "@/design-system";
import { motion } from "framer-motion";
import { useCreateJournalEntry } from "@/hooks/useJournalEntries";
import { JournalThreadPicker } from "@/components/journal/JournalThreadPicker";
import type { JournalThread } from "@/hooks/useJournalThreads";
import { toast } from "@/hooks/use-toast";
import { useCreditGate } from "@/hooks/useCreditGate";
import { useCompleteGate } from "@/hooks/useSpiritualDNA";
import { isGateId } from "@/lib/consciousness/dailyGates";
import { useSearchParams, useNavigate } from "react-router-dom";

const MOODS = ["😌 Peaceful", "😊 Grateful", "🤔 Reflective", "😤 Restless", "😔 Heavy", "✨ Inspired"];

// Minimal shape of the Web Speech API recognition object (not in TS DOM lib).
interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: { length: number; [index: number]: SpeechRecognitionResult };
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function WritingCanvas() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlPrompt = searchParams.get("prompt");
  const gateParam = searchParams.get("gate");
  const requestedGate = isGateId(gateParam) ? gateParam : null;

  const { handleInsufficientCredits } = useCreditGate();
  const completeGate = useCompleteGate();
  const createEntry = useCreateJournalEntry();
  const { data: draft } = useJournalDraft();
  const saveDraft = useSaveJournalDraft();
  const clearDraft = useClearJournalDraft();

  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [listening, setListening] = useState(false);
  const [activeThread, setActiveThread] = useState<JournalThread | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Hydrate from draft (or open with a prompt passed by another screen)
  useEffect(() => {
    if (urlPrompt) {
      setContent(`↳ ${urlPrompt}\n\n`);
      textareaRef.current?.focus();
    } else if (draft?.content) {
      setContent(draft.content);
      setTitle(draft.title || "");
      setMood(draft.mood);
    }
  }, [urlPrompt, draft]);

  // Autosave draft on change (debounced so the buffer is never lost)
  useEffect(() => {
    if (!content && !title && !mood) return;
    const timer = setTimeout(() => {
      saveDraft.mutate({ title: title || undefined, content, mood: mood || undefined });
    }, 1500);
    return () => clearTimeout(timer);
  }, [content, title, mood, saveDraft]);

  // Stop recognition when the canvas unmounts
  useEffect(() => () => recognitionRef.current?.stop(), []);

  const handleSubmit = useCallback(async () => {
    const c = content.trim();
    if (!c) return;
    setSaving(true);
    try {
      const saved = await createEntry.mutateAsync({
        title: title.trim() || undefined,
        content: c,
        mood: mood || undefined,
        threadId: activeThread?.id || null,
      });
      setContent("");
      setTitle("");
      setMood(null);
      clearDraft.mutate();
      toast({ title: "Saved to your Journal ✍️" });
      // A single sentence should become an exploration: open the intelligence
      // pipeline for this entry immediately, exactly as requested by V12.
      if (saved?.id) navigate(`/app/journal/entry/${saved.id}`);
      if (requestedGate) {
        completeGate.mutate(
          { gate: requestedGate },
          {
            onError: (error) => {
              console.error("Journal entry saved but daily gate progress could not be updated", error);
              toast({ title: "Entry saved, but this daily gate could not be marked complete.", variant: "destructive" });
            },
          },
        );
      }
    } catch (e) {
      const status = (e as { context?: { status?: number } })?.context?.status;
      const message = e instanceof Error ? e.message : "";
      if (status === 402 || message.includes("402")) {
        handleInsufficientCredits();
        return;
      }
      console.error("Save error:", e);
      toast({ title: "Failed to save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }, [content, title, mood, activeThread?.id, createEntry, requestedGate, completeGate, clearDraft, handleInsufficientCredits]);

  const toggleVoice = useCallback(() => {
    const SR = getSpeechRecognition();
    if (!SR) {
      toast({ title: "Voice input not supported in this browser" });
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript + " ";
      }
      if (final.trim()) {
        setContent((prev) => (prev ? prev + " " : "") + final.trim());
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [listening]);

  const savedDraft = draft && draft.content.trim().length > 0 && draft.content === content;

  return (
    <motion.div
      className="glass-card rounded-3xl p-5 md:p-6 space-y-3"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-2 text-sm font-display text-foreground/80">
        <Sparkles className="w-4 h-4 text-primary" />
        What is happening within you today?
      </div>
      <p className="text-xs text-muted-foreground">
        Start anywhere. There is no right way to write.
      </p>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title (optional)"
        aria-label="Title (optional)"
        className="w-full bg-transparent text-sm font-display text-foreground placeholder:text-muted-foreground/40 border-0 outline-none"
      />

      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write freely..."
        aria-label="Journal entry"
        className="min-h-[180px] bg-transparent text-base font-body text-foreground placeholder:text-muted-foreground/50 border-0 outline-none resize-none leading-relaxed"
        rows={10}
      />

      <div className="flex flex-wrap gap-1.5">
        {MOODS.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mood === m}
            onClick={() => setMood(mood === m ? null : m)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-body transition-all ${
              mood === m
                ? "bg-primary/15 text-primary border border-primary/25"
                : "glass-subtle text-muted-foreground/60 hover:text-foreground/80"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-border/10">
        <button
          type="button"
          onClick={toggleVoice}
          aria-pressed={listening}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs transition-all ${
            listening
              ? "bg-destructive/15 text-destructive border border-destructive/25"
              : "glass-subtle text-muted-foreground/70 hover:text-foreground"
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span className="hidden sm:inline">{listening ? "Stop" : "Voice"}</span>
        </button>

        <JournalThreadPicker
          activeThreadId={activeThread?.id || null}
          onChange={setActiveThread}
        />

        <Button
          onClick={handleSubmit}
          disabled={!content.trim() || saving}
          className="ml-auto rounded-2xl font-display bg-gradient-sunrise text-primary-foreground shadow-lg shadow-primary/20 h-10 px-5 text-sm"
        >
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <PenLine className="w-4 h-4 mr-2" />}
          {saving ? "Saving…" : "Begin Writing"}
        </Button>
      </div>

      {savedDraft && (
        <p className="text-[10px] text-muted-foreground/60 text-right">Draft autosaved — you can come back anytime.</p>
      )}
    </motion.div>
  );
}
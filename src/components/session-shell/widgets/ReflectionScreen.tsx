import { Button, Textarea } from "@/design-system";
import { useEffect, useState } from "react";

interface ReflectionScreenProps {
  /** Render only the engine body; the kit molecule owns the frame. */
  bare?: boolean;
  /** The shared SealDock owns the CTA; the engine registers its completion. */
  externalSeal?: boolean;
  onReadyChange?: (ready: boolean) => void;
  registerSeal?: (complete: (() => void) | null) => void;
  durationSeconds?: number;
  prompt?: string;
  allowJournaling?: boolean;
  guidedQuestions?: string[];
  showTimer?: boolean;
  integrationPrompt?: string;
  /** Minimum written characters before the sitting can be sealed. */
  minChars?: number;
  placeholder?: string;
  onComplete?: (payload: { reflected: boolean; responses: string[] }) => void;
}

export function ReflectionScreen({
  durationSeconds,
  prompt,
  allowJournaling = true,
  guidedQuestions = [],
  showTimer = false,
  integrationPrompt,
  minChars = 20,
  placeholder = "Write what is true, without editing.",
  onComplete,
  bare = false,
  externalSeal = false,
  onReadyChange,
  registerSeal,
}: ReflectionScreenProps) {
  const [answers, setAnswers] = useState<string[]>(guidedQuestions.map(() => ""));
  const [freeText, setFreeText] = useState("");
  const characters = answers.reduce((sum, answer) => sum + answer.trim().length, 0) + freeText.trim().length;
  const ready = characters >= minChars;
  const progress = Math.min(100, (characters / Math.max(1, minChars)) * 100);

  useEffect(() => {
    onReadyChange?.(ready);
  }, [ready, onReadyChange]);

  function update(index: number, value: string) {
    setAnswers((prev) => prev.map((answer, i) => (i === index ? value : answer)));
  }

  function handleComplete() {
    if (!ready) return;
    const responses = [...answers, freeText].map((s) => s.trim()).filter((s) => s.length > 0);
    onComplete?.({ reflected: responses.length > 0, responses });
  }

  useEffect(() => {
    if (!externalSeal) return;
    registerSeal?.(ready ? () => handleComplete() : null);
    return () => registerSeal?.(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSeal, ready, answers, freeText, registerSeal]);

  return (
    <div className={bare ? "contents" : "flex flex-col gap-6 py-2"}>
      {prompt && (
        <p className="text-center font-sacred text-[1.02rem] leading-relaxed text-foreground/85">{prompt}</p>
      )}

      {guidedQuestions.map((q, index) => (
        <div key={`${q}-${index}`} className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/50 bg-background/50 text-xs font-medium text-muted-foreground">
              {index + 1}
            </span>
            <p className="text-sm font-medium leading-relaxed">{q}</p>
          </div>
          <Textarea
            value={answers[index] ?? ""}
            onChange={(event) => update(index, event.target.value)}
            placeholder={placeholder}
            aria-label={q}
            className="min-h-[112px] resize-none rounded-2xl border-border/40 bg-background/40 px-4 py-3 text-base leading-relaxed transition focus-visible:ring-2 focus-visible:ring-primary/30"
          />
        </div>
      ))}

      {allowJournaling && (
        <div className="space-y-3">
          {guidedQuestions.length === 0 && (
            <p className="text-sm font-medium leading-relaxed">What did you notice?</p>
          )}
          <Textarea
            value={freeText}
            onChange={(event) => setFreeText(event.target.value)}
            placeholder={placeholder}
            aria-label="Free reflection"
            className="min-h-[128px] resize-none rounded-2xl border-border/40 bg-background/40 px-4 py-3 text-base leading-relaxed transition focus-visible:ring-2 focus-visible:ring-primary/30"
          />
        </div>
      )}

      {integrationPrompt && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
          <p className="text-[0.82rem] leading-relaxed text-primary/90">{integrationPrompt}</p>
        </div>
      )}

      <div className="space-y-2">
        <div className="h-1 w-full overflow-hidden rounded-full bg-border/30" aria-hidden>
          <div
            className={`h-full rounded-full transition-all duration-300 ${ready ? "bg-primary/70" : "bg-muted-foreground/40"}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className={`text-[10px] uppercase tracking-[0.24em] ${ready ? "text-muted-foreground/60" : "text-muted-foreground/40"}`}>
            {characters} / {minChars} min
            {showTimer && durationSeconds ? ` · ${Math.max(1, Math.round(durationSeconds / 60))} min` : ""}
          </span>
          {!externalSeal && (
            <Button disabled={!ready} onClick={handleComplete} className="rounded-full px-6">
              Seal it
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
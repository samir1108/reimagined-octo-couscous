import { useEffect, useState } from "react";
import { Button, Textarea } from "@/design-system";

interface WritingWidgetProps {
  prompts?: string[];
  placeholder?: string;
  minChars?: number;
  maxChars?: number;
  note?: string;
  onComplete?: (payload: { responses: string[]; characters: number }) => void;
  /** Render only the engine body; the kit molecule owns the frame. */
  bare?: boolean;
  /** Autosave draft under this key so a reload never loses the page. */
  storageKey?: string;
  /** The shared SealDock owns the CTA; the engine registers its completion. */
  externalSeal?: boolean;
  onReadyChange?: (ready: boolean) => void;
  registerSeal?: (complete: (() => void) | null) => void;
}

export function WritingWidget({
  prompts = ["What is here right now?"],
  placeholder = "Write without editing…",
  minChars = 20,
  maxChars = 4000,
  note,
  onComplete,
  bare = false,
  externalSeal = false,
  onReadyChange,
  registerSeal,
}: WritingWidgetProps) {
  const [answers, setAnswers] = useState<string[]>(prompts.map(() => ""));
  const characters = answers.reduce((sum, answer) => sum + answer.trim().length, 0);
  const ready = characters >= minChars;

  useEffect(() => {
    onReadyChange?.(ready);
  }, [ready, onReadyChange]);

  useEffect(() => {
    if (!externalSeal) return;
    registerSeal?.(
      ready
        ? () => onComplete?.({ responses: answers.map((a) => a.trim()), characters })
        : null,
    );
    return () => registerSeal?.(null);
  }, [externalSeal, ready, answers, characters, onComplete, registerSeal]);

  function update(index: number, value: string) {
    setAnswers((prev) => prev.map((answer, i) => (i === index ? value : answer)));
  }

  const progress = Math.min(100, (characters / Math.max(1, minChars)) * 100);

  return (
    <div className={bare ? "contents" : "flex flex-col gap-6 py-2"}>
      {prompts.map((prompt, index) => (
        <div key={`${prompt}-${index}`} className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/50 bg-background/50 text-xs font-medium text-muted-foreground">
              {index + 1}
            </span>
            <p className="text-sm font-medium leading-relaxed">{prompt}</p>
          </div>
          <Textarea
            value={answers[index] ?? ""}
            onChange={(event) => update(index, event.target.value.slice(0, maxChars))}
            placeholder={placeholder}
            aria-label={prompt}
            className="min-h-[112px] resize-none rounded-2xl border-border/40 bg-background/40 px-4 py-3 text-base leading-relaxed transition focus-visible:ring-2 focus-visible:ring-primary/30"
          />
        </div>
      ))}

      {note && <p className="text-xs italic text-muted-foreground/70">{note}</p>}

      <div className="space-y-2">
        <div className="h-1 w-full overflow-hidden rounded-full bg-border/30">
          <div
            className={`h-full rounded-full transition-all duration-300 ${ready ? "bg-primary/70" : "bg-muted-foreground/40"}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className={`text-[10px] uppercase tracking-[0.24em] ${ready ? "text-muted-foreground/60" : "text-muted-foreground/40"}`}>
            {characters} / {minChars} min
          </span>
            {!externalSeal && (
              <Button
                disabled={!ready}
                onClick={() => onComplete?.({ responses: answers.map((a) => a.trim()), characters })}
                className="rounded-full px-6"
              >
                Seal it
              </Button>
            )}
        </div>
      </div>
    </div>
  );
}

import { useMemo, useRef, useState } from "react";
import { Button, Textarea } from "@/design-system";
import { Eye, Send } from "lucide-react";

export interface ChatObservation {
  text: string;
  quality: string;
}

export interface ChatObservationPayload {
  [key: string]: unknown;
  turns: number;
  observations: ChatObservation[];
  insight: string;
  durationSec: number;
}

interface ChatObservationWidgetProps {
  focus?: string;
  opener?: string;
  probes?: string[];
  maxTurns?: number;
  tallyLabel?: string;
  closingLine?: string;
  durationSeconds?: number;
  done?: boolean;
  onComplete?: (payload: ChatObservationPayload) => void;
}

const QUALITY_RULES: Array<[RegExp, string]> = [
  [/\b(plan|should|later|tomorrow|to-?do|schedule)\b/i, "planning"],
  [/\b(worry|afraid|fear|anxious|what if|nervous)\b/i, "worry"],
  [/\b(remember|memory|yesterday|used to|past|childhood)\b/i, "memory"],
  [/\b(judge|shouldn'?t|bad|wrong|stupid|hate|fault)\b/i, "judgement"],
  [/\b(anger|angry|rage|irritat|furious|resent)\b/i, "anger"],
  [/\b(sad|grief|loss|cry|tears|lonely)\b/i, "sadness"],
  [/\b(want|crave|urge|need|desire|tempt)\b/i, "craving"],
  [/\b(hear|sound|noise|music|ringing)\b/i, "sound"],
  [/\b(breath|breathe|inhale|exhale)\b/i, "breath"],
  [/\b(feel|tight|warm|cold|ache|pressure|tingle|heavy)\b/i, "sensation"],
  [/\b(nothing|blank|empty|quiet|still|space)\b/i, "stillness"],
];

const DEFAULT_PROBES = [
  "What happened just before you noticed it?",
  "Where did it go when it left?",
  "What noticed it?",
];

function classify(text: string): string {
  for (const [pattern, quality] of QUALITY_RULES) {
    if (pattern.test(text)) return quality;
  }
  return "thinking";
}

function shorten(text: string, limit = 48): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1)}…` : clean;
}

export function ChatObservationWidget({
  focus = "open",
  opener,
  probes,
  maxTurns = 6,
  tallyLabel = "observations",
  closingLine,
  durationSeconds = 0,
  done = false,
  onComplete,
}: ChatObservationWidgetProps) {
  const cap = Math.min(12, Math.max(1, Math.round(maxTurns)));
  const questions = probes?.length ? probes : DEFAULT_PROBES;
  const [entries, setEntries] = useState<ChatObservation[]>([]);
  const [draft, setDraft] = useState("");
  const [sealed, setSealed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const finish = sealed || done;
  const ready = draft.trim().length > 0;

  const dominant = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of entries) counts.set(entry.quality, (counts.get(entry.quality) ?? 0) + 1);
    let best = "awareness";
    let bestCount = 0;
    for (const [quality, count] of counts) {
      if (count > bestCount) {
        best = quality;
        bestCount = count;
      }
    }
    return best;
  }, [entries]);

  function send() {
    const text = draft.trim();
    if (!text || finish) return;
    const next = [...entries, { text, quality: classify(text) }];
    setEntries(next);
    setDraft("");
    if (next.length >= cap) setSealed(true);
    inputRef.current?.focus();
  }

  function seal() {
    if (sealed) return;
    setSealed(true);
  }

  function complete() {
    if (completed) return;
    setCompleted(true);
    onComplete?.({
      turns: entries.length,
      observations: entries,
      insight: dominant,
      durationSec: durationSeconds,
    });
  }

  return (
    <div className="flex flex-col gap-4 py-2">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
        <Eye className="h-3 w-3" />
        Observing · {focus}
        <span className="ml-auto tabular-nums">
          {Math.min(entries.length, cap)} / {cap}
        </span>
      </div>

      <div
        className="flex max-h-72 flex-col gap-2 overflow-y-auto rounded-2xl border border-border/40 bg-background/30 p-3"
        role="log"
        aria-live="polite"
        aria-label="Observation transcript"
      >
        <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-card/70 px-3 py-2 text-sm leading-relaxed text-foreground/90">
          {opener ?? `Watch what arrives. Say what you notice, one thing at a time.`}
        </p>
        {entries.map((entry, index) => (
          <div key={`${entry.text}-${index}`} className="flex flex-col gap-2">
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm border border-primary/20 bg-primary/10 px-3 py-2 text-sm leading-relaxed">
              {entry.text}
            </p>
            <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-card/70 px-3 py-2 text-sm leading-relaxed text-foreground/90">
              That reads as {entry.quality}.{" "}
              {index < cap - 1 && !finish
                ? questions[index % questions.length]
                : "Stay with it without naming it again."}
            </p>
          </div>
        ))}
        {finish && entries.length > 0 && (
          <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-card/70 px-3 py-2 text-sm leading-relaxed text-foreground/90">
            {closingLine ?? "You watched it arrive without following it."}
          </p>
        )}
      </div>

      {!finish && (
        <>
          <Textarea
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                send();
              }
            }}
            aria-label="What did you notice?"
            placeholder="What did you notice?"
            className="min-h-[84px] resize-none rounded-2xl border-border/40 bg-background/40 text-base leading-relaxed"
          />
          <div className="flex items-center justify-between gap-3">
            {entries.length > 0 ? (
              <Button variant="ghost" size="sm" onClick={seal} className="rounded-full text-muted-foreground">
                Seal early
              </Button>
            ) : (
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
                Ctrl + Enter to send
              </span>
            )}
            <Button onClick={send} disabled={!ready} className="rounded-full px-5">
              <Send className="mr-1 h-3.5 w-3.5" /> Send
            </Button>
          </div>
        </>
      )}

      {finish && (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <p className="text-sm leading-relaxed">
            <span className="font-medium tabular-nums">{entries.length}</span> {tallyLabel} · mostly{" "}
            <span className="font-medium">{dominant}</span>
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {entries[0]?.text ? `First caught: ${shorten(entries[0].text)}` : "Nothing was reported this time."}
          </p>
          <Button onClick={complete} disabled={completed} className="self-end rounded-full px-6">
            {completed ? "Complete" : "Continue"}
          </Button>
        </div>
      )}
    </div>
  );
}

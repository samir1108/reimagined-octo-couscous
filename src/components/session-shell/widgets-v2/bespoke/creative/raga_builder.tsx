import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep, playTones } from "../../kit/feedback";

const NOTES = [
  { name: "Sa", freq: 262 },
  { name: "Re", freq: 294 },
  { name: "Ga", freq: 330 },
  { name: "Ma", freq: 349 },
  { name: "Pa", freq: 392 },
  { name: "Dha", freq: 440 },
  { name: "Ni", freq: 494 },
] as const;

export function RagaBuilderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [notes, setNotes] = useWidgetDraft<string[]>(def.id, ["Sa", "Ga", "Pa"]);

  const toggle = (name: string) => {
    hapticStep();
    setNotes((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]));
  };

  const play = () => {
    const chosen = NOTES.filter((note) => notes.includes(note.name));
    if (chosen.length === 0) return;
    playTones(
      chosen.map((note, index) => ({ freq: note.freq, ms: 420, gain: 0.03, delayMs: index * 280 })),
    );
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button variant="ghost" onClick={play} className="rounded-full text-muted-foreground" disabled={notes.length === 0}>
            Hear the raga
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ notes });
            }}
            disabled={notes.length === 0}
            label="Keep the raga"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex h-20 items-center justify-between overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] px-5">
          <span aria-hidden className="absolute left-5 right-5 top-1/2 h-px -translate-y-1/2 bg-border/40" />
          {NOTES.map((note) => {
            const on = notes.includes(note.name);
            return (
              <span
                key={note.name}
                className={cn(
                  "relative grid h-6 w-6 place-items-center rounded-full border text-[8px] transition-all duration-300",
                  on
                    ? "border-primary/70 bg-primary/25 text-primary shadow-[0_0_14px_hsl(var(--primary)/0.7)]"
                    : "border-border/50 bg-background/60 text-transparent",
                )}
              >
                {note.name}
              </span>
            );
          })}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="Notes">
          {NOTES.map((note) => {
            const active = notes.includes(note.name);
            return (
              <button
                key={note.name}
                type="button"
                onClick={() => toggle(note.name)}
                aria-pressed={active}
                className={cn(
                  "h-10 rounded-2xl border text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {note.name}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

import { useState } from "react";
import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const QUICK = ["Thinking", "Sound", "Planning", "Sensation", "Memory"] as const;

export function NotingPadWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [notes, setNotes] = useWidgetDraft<string[]>(def.id, []);
  const [draft, setDraft] = useState("");

  const add = (note: string) => {
    const clean = note.trim();
    if (!clean) return;
    hapticStep();
    setNotes((prev) => [...prev, clean].slice(-12));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {notes.length} {notes.length === 1 ? "note" : "notes"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ notes });
            }}
            disabled={notes.length === 0}
            label="Seal the notings"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="min-h-[52px] rounded-3xl border border-dashed border-border/35 bg-card/20 px-3 py-3">
          {notes.length === 0 ? (
            <p className="text-center text-sm italic text-muted-foreground">Nothing yet. Note what arrived.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {notes.map((note, index) => (
                <span
                  key={`${note}-${index}`}
                  className="rounded-full border border-primary/25 bg-primary/[0.08] px-2.5 py-1 text-[11px] text-foreground/85"
                >
                  {note}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Quick notes">
          {QUICK.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => add(item)}
              className="rounded-full border border-border/35 bg-card/20 px-3 py-1.5 text-[12px] text-foreground/75 transition-all duration-200 hover:-translate-y-px hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <TextField
              value={draft}
              onChange={setDraft}
              placeholder="Name one more, in your own words"
              label="Custom note"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              add(draft);
              setDraft("");
            }}
            disabled={!draft.trim()}
            className={cn(
              "shrink-0 self-end rounded-2xl border px-4 py-3 text-xs font-medium transition-all",
              draft.trim()
                ? "border-primary/45 bg-primary/10 text-primary hover:border-primary/60"
                : "cursor-not-allowed border-border/30 text-muted-foreground/50",
            )}
          >
            Add
          </button>
        </div>
      </div>
    </WidgetStage>
  );
}

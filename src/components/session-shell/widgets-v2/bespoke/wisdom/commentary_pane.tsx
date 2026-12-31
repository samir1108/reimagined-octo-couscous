import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const LENSES = ["Literal", "Metaphor", "Practice", "Modern"] as const;

export function CommentaryPaneWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ lens: string | null; note: string }>(def.id, { lens: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.lens ? draft.lens : "choose a lens"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ lens: draft.lens, note: draft.note.trim() });
            }}
            disabled={!draft.note.trim()}
            label="Keep the commentary"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
          <p className="font-serif text-xl leading-relaxed text-foreground/95">{def.description}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Lens">
          {LENSES.map((lens) => {
            const active = draft.lens === lens;
            return (
              <button
                key={lens}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, lens }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {lens}
              </button>
            );
          })}
        </div>
        <TextArea
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          minHeight={100}
          placeholder="What does this line open for you?"
          label="Commentary"
        />
      </div>
    </WidgetStage>
  );
}

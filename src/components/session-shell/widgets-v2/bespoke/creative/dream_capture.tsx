import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const FEELINGS = ["Vivid", "Fragmented", "Symbolic", "Calm", "Strange"] as const;

export function DreamCaptureWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ title: string; dream: string; feeling: string | null }>(def.id, {
    title: "",
    dream: "",
    feeling: null,
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.feeling ?? "capture what remains"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ title: draft.title.trim(), dream: draft.dream.trim(), feeling: draft.feeling });
            }}
            disabled={!draft.dream.trim()}
            label="Keep the dream"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-violet-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(167,139,250,0.12),transparent_70%)] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(167,139,250,0.18),transparent_70%)] blur-2xl"
          />
          <div className="relative space-y-2">
            <TextField value={draft.title} onChange={(title) => setDraft((prev) => ({ ...prev, title }))} placeholder="A name for the dream (optional)" label="Dream title" />
            <TextArea
              value={draft.dream}
              onChange={(dream) => setDraft((prev) => ({ ...prev, dream }))}
              minHeight={112}
              placeholder="Write what is still warm. Details will fade fast."
              label="Dream"
            />
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Dream feeling">
          {FEELINGS.map((feeling) => {
            const active = draft.feeling === feeling;
            return (
              <button
                key={feeling}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, feeling }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {feeling}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

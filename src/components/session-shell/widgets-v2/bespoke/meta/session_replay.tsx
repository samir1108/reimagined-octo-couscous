import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { reduceEvents } from "@/lib/session-shell/widgets-v2/runtime";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function SessionReplayWidget({ def, emit, events = [] }: WidgetProps) {
  const session = useWidgetSession(emit);
  const ledger = reduceEvents(events);
  const replay = events.slice(-6);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ledger.completed} completed · {ledger.skipped.length} skipped
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ steps: ledger.steps.length, completed: ledger.completed });
            }}
            label="Replay the sitting"
          />
        </>
      }
    >
      <div className="space-y-3">
        {replay.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border/35 bg-card/20 px-4 py-8 text-center text-sm italic text-muted-foreground">
            Nothing to replay yet. The sitting will show up here.
          </p>
        ) : (
          <div className="flex items-end justify-between gap-2 rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5">
            {replay.map((event, index) => (
              <div key={`${event.at}-${index}`} className="flex flex-1 flex-col items-center gap-2">
                <span
                  aria-hidden
                  className={
                    event.type === "complete"
                      ? "h-8 w-8 rounded-full border border-primary/50 bg-primary/20 shadow-[0_0_16px_hsl(var(--primary)/0.6)]"
                      : event.type === "skip"
                        ? "h-8 w-8 rounded-full border border-border/50 bg-border/30"
                        : "h-6 w-6 rounded-full border border-border/40 bg-card/40"
                  }
                />
                <span className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
                  {event.type}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="text-center text-[11px] italic text-muted-foreground">
          Look back without judgment. It was what it was.
        </p>
      </div>
    </WidgetStage>
  );
}

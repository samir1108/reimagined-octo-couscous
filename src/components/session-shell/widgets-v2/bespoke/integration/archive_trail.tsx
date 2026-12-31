import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps, WidgetEvent } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { reduceEvents } from "@/lib/session-shell/widgets-v2/runtime";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function ArchiveTrailWidget({ def, emit, events = [] }: WidgetProps) {
  const session = useWidgetSession(emit);
  const ledger = reduceEvents(events);
  const trail: WidgetEvent[] = events.filter((event) => event.type === "complete" || event.type === "skip").slice(-8);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ledger.steps.length} {ledger.steps.length === 1 ? "step" : "steps"} traced
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ trail: trail.map((event) => event.widgetId) });
            }}
            label="Close the trail"
          />
        </>
      }
    >
      <div className="space-y-3">
        {trail.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border/35 bg-card/20 px-4 py-8 text-center text-sm italic text-muted-foreground">
            The trail is still empty. It will fill as you sit.
          </p>
        ) : (
          <ol className="relative space-y-2 border-l border-border/40 pl-4">
            {trail.map((event, index) => {
              const widgetName = getWidgetDef(event.widgetId)?.name ?? event.widgetId;
              const complete = event.type === "complete";
              return (
                <li key={`${event.widgetId}-${index}`} className="relative">
                  <span
                    aria-hidden
                    className={`absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border ${
                      complete
                        ? "border-primary/70 bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]"
                        : "border-border/60 bg-border/40"
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-border/30 bg-card/20 px-3 py-2">
                    <span className="truncate text-[13px] text-foreground/85">{widgetName}</span>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70">
                      {complete ? "done" : "skipped"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { sessionSummary } from "@/lib/session-shell/widgets-v2/runtime";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function SessionSummaryWidget({ def, emit, events = [] }: WidgetProps) {
  const session = useWidgetSession(emit);
  const summary = sessionSummary(events);
  const metrics: Array<[string, string]> = [
    ["Steps", String(summary.steps)],
    ["Minutes", String(summary.minutes)],
    ["Insights", String(summary.insights)],
    ["Skipped", String(summary.skipped)],
  ];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            this sitting
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ ...summary });
            }}
            label="Carry this forward"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-2 text-center">
          {metrics.map(([label, value]) => (
            <div
              key={label}
              className="relative overflow-hidden rounded-2xl border border-border/35 bg-card/30 px-2 py-3 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04)]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-3 top-0 h-10 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-lg"
              />
              <p className="relative font-display text-xl font-light tabular-nums tracking-tight text-foreground/95">{value}</p>
              <p className="relative text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
        {summary.insightLines.length > 0 ? (
          <ul className="space-y-2">
            {summary.insightLines.slice(0, 3).map((line, index) => (
              <li
                key={index}
                className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 pl-4 text-[12px] italic leading-relaxed text-foreground/85"
              >
                <span aria-hidden className="absolute inset-y-2 left-1.5 w-0.5 rounded-full bg-primary/50" />
                <span className="truncate">{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-[11px] italic text-muted-foreground">
            Nothing to collect. The sitting itself counts.
          </p>
        )}
      </div>
    </WidgetStage>
  );
}

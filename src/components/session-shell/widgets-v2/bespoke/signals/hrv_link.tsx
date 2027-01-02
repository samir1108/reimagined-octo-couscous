import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { WaveformMeter } from "../../primitives";

const TIMES = ["Morning", "Evening"] as const;

export function HrvLinkWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ value: string; when: string | null }>(def.id, { value: "", when: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.value ? `${draft.value} ms` : "HRV link"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ hrv: Number(draft.value) || null, when: draft.when });
            }}
            disabled={!draft.value.trim()}
            label="Log the reading"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex flex-col items-center gap-3 overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] px-4 py-6">
          <WaveformMeter active bars={26} />
          <p className="text-[11px] text-muted-foreground">No device connected — type the reading yourself.</p>
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">HRV (ms)</p>
          <TextField
            value={draft.value}
            onChange={(value) => setDraft((prev) => ({ ...prev, value: value.replace(/[^0-9]/g, "").slice(0, 3) }))}
            placeholder="e.g. 48"
            label="HRV value"
          />
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="When">
          {TIMES.map((when) => {
            const active = draft.when === when;
            return (
              <button
                key={when}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, when }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {when}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

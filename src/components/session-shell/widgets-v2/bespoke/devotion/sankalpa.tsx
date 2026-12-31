import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const HORIZONS = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "season", label: "This season" },
] as const;

export function SankalpaWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ vow: string; horizon: string | null }>(def.id, { vow: "", horizon: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.horizon ? draft.horizon : "set the horizon"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ vow: draft.vow.trim(), horizon: draft.horizon });
            }}
            disabled={!draft.vow.trim() || !draft.horizon}
            label="Hold the sankalpa"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] p-4 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
          <p className="mb-3 font-serif text-lg text-foreground/95">What do you vow to remember?</p>
          <TextField
            value={draft.vow}
            onChange={(vow) => setDraft((prev) => ({ ...prev, vow }))}
            placeholder="Say it simply, in the present tense"
            label="Sankalpa"
          />
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="Horizon">
          {HORIZONS.map((horizon) => {
            const active = draft.horizon === horizon.id;
            return (
              <button
                key={horizon.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, horizon: horizon.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {horizon.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

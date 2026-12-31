import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const FRICTIONS = ["Phone", "Mess", "Tiredness", "Too busy", "No quiet place", "Forgetting"] as const;

export function FrictionMapperWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ points: string[]; remove: string }>(def.id, { points: [], remove: "" });

  const toggle = (point: string) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      points: prev.points.includes(point) ? prev.points.filter((item) => item !== point) : [...prev.points, point],
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.points.length} {draft.points.length === 1 ? "friction" : "frictions"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ points: draft.points, remove: draft.remove.trim() });
            }}
            disabled={draft.points.length === 0}
            label="Remove one friction"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">Where does the practice get stuck?</p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Friction points">
          {FRICTIONS.map((point) => {
            const active = draft.points.includes(point);
            return (
              <button
                key={point}
                type="button"
                onClick={() => toggle(point)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {point}
              </button>
            );
          })}
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">One friction to remove</p>
          <TextField
            value={draft.remove}
            onChange={(remove) => setDraft((prev) => ({ ...prev, remove }))}
            placeholder="The one you can remove today"
            label="Remove friction"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

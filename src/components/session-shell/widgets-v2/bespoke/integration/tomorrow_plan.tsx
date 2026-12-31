import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function TomorrowPlanWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ items: string[]; kindness: string }>(def.id, {
    items: ["", "", ""],
    kindness: "",
  });
  const filled = draft.items.filter((item) => item.trim()).length;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {filled} / 3 for tomorrow
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ items: draft.items.filter((item) => item.trim()), kindness: draft.kindness.trim() });
            }}
            disabled={filled === 0}
            label="Set tomorrow"
          />
        </>
      }
    >
      <div className="space-y-2">
        <p className="mb-1 text-center text-sm leading-relaxed text-muted-foreground">
          No more than three. The rest can wait.
        </p>
        {draft.items.map((item, index) => (
          <div key={index} className="flex items-center gap-3 rounded-2xl border border-border/30 bg-card/20 px-3 py-2.5">
            <span
              aria-hidden
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10 text-[10px] tabular-nums text-primary"
            >
              {index + 1}
            </span>
            <div className="flex-1">
              <TextField
                value={item}
                onChange={(value) => setDraft((prev) => ({ ...prev, items: prev.items.map((v, i) => (i === index ? value : v)) }))}
                placeholder={index === 0 ? "The most important thing" : "And what else?"}
                label={`Tomorrow ${index + 1}`}
              />
            </div>
          </div>
        ))}
        <div className="rounded-2xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-3 py-2.5">
          <p className="mb-1 text-[10px] uppercase tracking-[0.22em] text-primary/80">One kindness for myself</p>
          <TextField
            value={draft.kindness}
            onChange={(kindness) => setDraft((prev) => ({ ...prev, kindness }))}
            placeholder="Something gentle you will allow"
            label="Kindness"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

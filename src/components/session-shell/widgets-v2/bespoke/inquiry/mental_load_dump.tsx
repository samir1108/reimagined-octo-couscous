import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

const SLOTS = 5;

export function MentalLoadDumpWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [items, setItems] = useWidgetDraft<string[]>(def.id, Array.from({ length: SLOTS }, () => ""));
  const filled = items.filter((item) => item.trim()).length;

  const update = (index: number, value: string) =>
    setItems((prev) => prev.map((item, i) => (i === index ? value : item)));

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {filled} {filled === 1 ? "thing" : "things"} on the mind
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ items: items.filter((item) => item.trim()) });
            }}
            disabled={filled === 0}
            label="Put it down"
          />
        </>
      }
    >
      <div className="space-y-2">
        <p className="mb-1 text-sm leading-relaxed text-muted-foreground">
          Empty the shelf. You do not have to solve any of it right now.
        </p>
        {Array.from({ length: SLOTS }, (_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-2xl border border-border/30 bg-card/20 px-3 py-2.5">
            <span
              aria-hidden
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border/50 text-[10px] tabular-nums text-muted-foreground"
            >
              {index + 1}
            </span>
            <div className="flex-1">
              <TextField
                value={items[index] ?? ""}
                onChange={(value) => update(index, value)}
                placeholder={index === 0 ? "What is taking up space?" : "And what else?"}
                label={`Load ${index + 1}`}
              />
            </div>
          </div>
        ))}
      </div>
    </WidgetStage>
  );
}

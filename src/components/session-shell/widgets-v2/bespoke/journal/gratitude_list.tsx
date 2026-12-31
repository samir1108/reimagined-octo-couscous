import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

const PLACEHOLDERS = ["Something small", "Someone ordinary", "Something you almost missed"];

export function GratitudeListWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [items, setItems] = useWidgetDraft<string[]>(def.id, ["", "", ""]);
  const filled = items.filter((item) => item.trim()).length;

  const update = (index: number, value: string) =>
    setItems((prev) => prev.map((item, i) => (i === index ? value : item)));

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {filled} / 3
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ items: items.filter((item) => item.trim()) });
            }}
            disabled={filled === 0}
            label="Carry this"
          />
        </>
      }
    >
      <div className="space-y-2">
        {PLACEHOLDERS.map((placeholder, index) => (
          <div
            key={index}
            className="flex items-center gap-3 rounded-2xl border border-border/30 bg-card/20 px-3 py-2.5"
          >
            <span
              aria-hidden
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10 text-[10px] tabular-nums text-primary"
            >
              {index + 1}
            </span>
            <div className="flex-1">
              <TextField
                value={items[index] ?? ""}
                onChange={(value) => update(index, value)}
                placeholder={placeholder}
                label={`Gratitude ${index + 1}`}
              />
            </div>
          </div>
        ))}
      </div>
    </WidgetStage>
  );
}

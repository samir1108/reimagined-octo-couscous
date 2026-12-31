import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

const PLACEHOLDERS = ["A moment this week", "Something you did differently", "What someone noticed"];

export function EvidenceLogWidget({ def, emit }: WidgetProps) {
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
            {filled} {filled === 1 ? "proof" : "proofs"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ items: items.filter((item) => item.trim()) });
            }}
            disabled={filled === 0}
            label="Log the evidence"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center font-serif text-lg leading-relaxed text-foreground/90">What is evidence that you are changing?</p>
        <div className="space-y-2">
          {PLACEHOLDERS.map((placeholder, index) => (
            <div key={index} className="relative overflow-hidden rounded-2xl border border-border/30 bg-card/20 px-3 py-2.5">
              <span
                aria-hidden
                className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary/50"
              />
              <TextField
                value={items[index] ?? ""}
                onChange={(value) => update(index, value)}
                placeholder={placeholder}
                label={`Evidence ${index + 1}`}
              />
            </div>
          ))}
        </div>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

const SLOTS = 4;

export function IdentityMapWidget({ def, emit }: WidgetProps) {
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
            {filled} / {SLOTS} identities
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ statements: items.filter((item) => item.trim()) });
            }}
            disabled={filled === 0}
            label="See the map"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Finish each line quickly. Do not curate.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: SLOTS }, (_, index) => (
            <div key={index} className="rounded-2xl border border-border/30 bg-card/20 px-3 py-2.5">
              <p className="mb-1 text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">I am…</p>
              <TextField
                value={items[index] ?? ""}
                onChange={(value) => update(index, value)}
                placeholder="a role, a trait, a story"
                label={`Identity ${index + 1}`}
              />
            </div>
          ))}
        </div>
      </div>
    </WidgetStage>
  );
}

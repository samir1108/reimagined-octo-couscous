import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const OFFERINGS = [
  { id: "flowers", label: "Flowers", detail: "Something beautiful", art: "radial-gradient(circle at 30% 30%, rgba(244,114,182,0.4), transparent 70%)" },
  { id: "water", label: "Water", detail: "Something clear", art: "radial-gradient(circle at 70% 30%, rgba(56,189,248,0.4), transparent 70%)" },
  { id: "light", label: "Light", detail: "Something bright", art: "radial-gradient(circle at 50% 40%, rgba(251,191,36,0.45), transparent 70%)" },
  { id: "fruit", label: "Fruit", detail: "Something sweet", art: "radial-gradient(circle at 30% 70%, rgba(52,211,153,0.4), transparent 70%)" },
  { id: "kindness", label: "Kindness", detail: "Something done", art: "radial-gradient(circle at 70% 70%, rgba(167,139,250,0.4), transparent 70%)" },
] as const;

export function OfferingPlateWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ offering: string | null; note: string }>(def.id, { offering: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.offering ? draft.offering : "what will you offer?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ offering: draft.offering, note: draft.note.trim() });
            }}
            disabled={!draft.offering}
            label="Offer it"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Offering">
          {OFFERINGS.map((item) => {
            const active = draft.offering === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, offering: item.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span aria-hidden className="block h-10 w-full rounded-xl" style={{ background: item.art }} />
                <span className={cn("mt-2 block text-sm", active ? "text-primary" : "text-foreground/90")}>{item.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="For whom, or why? (optional)"
          label="Offering note"
        />
      </div>
    </WidgetStage>
  );
}

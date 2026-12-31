import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const CADENCES = ["Daily", "Weekly", "After each sit"] as const;

export function AccountabilityPactWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ partner: string; cadence: string | null; ask: string }>(def.id, {
    partner: "",
    cadence: null,
    ask: "",
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.cadence ?? "a witness, not a judge"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ partner: draft.partner.trim(), cadence: draft.cadence, ask: draft.ask.trim() });
            }}
            disabled={!draft.partner.trim() || !draft.cadence}
            label="Make the pact"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">With</p>
          <TextField value={draft.partner} onChange={(partner) => setDraft((prev) => ({ ...prev, partner }))} placeholder="A person you trust" label="Accountability partner" />
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="Cadence">
          {CADENCES.map((cadence) => {
            const active = draft.cadence === cadence;
            return (
              <button
                key={cadence}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, cadence }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {cadence}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.ask}
          onChange={(ask) => setDraft((prev) => ({ ...prev, ask }))}
          placeholder="What should they ask you? (optional)"
          label="The question they ask"
        />
      </div>
    </WidgetStage>
  );
}

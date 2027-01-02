import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const NAMES = ["Awareness", "Presence", "The Witness", "No one"] as const;

export function ObserverNameWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ name: string; picked: string | null }>(def.id, { name: "", picked: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.picked ?? (draft.name.trim() || "who is noticing?")}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ name: draft.name.trim(), picked: draft.picked });
            }}
            disabled={!draft.name.trim() && !draft.picked}
            label="Name the observer"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-32 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_50%,hsl(var(--primary)/0.16),transparent_70%)]">
          <span
            aria-hidden
            className="pointer-events-none absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
          />
          <span className="relative grid h-16 w-16 place-items-center rounded-full border border-primary/30">
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.9)]" />
          </span>
        </div>
        <TextField
          value={draft.name}
          onChange={(name) => setDraft((prev) => ({ ...prev, name }))}
          placeholder="Give it whatever name feels true — or none"
          label="Observer name"
        />
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Or pick">
          {NAMES.map((name) => {
            const active = draft.picked === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, picked: prev.picked === name ? null : name }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

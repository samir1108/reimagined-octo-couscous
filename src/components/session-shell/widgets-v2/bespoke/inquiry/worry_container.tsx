import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const CONTAINERS = [
  { id: "box", label: "A box", detail: "Closed on a shelf", art: "radial-gradient(circle at 30% 30%, rgba(251,191,36,0.35), transparent 70%)" },
  { id: "river", label: "A river", detail: "Carried downstream", art: "radial-gradient(circle at 70% 30%, rgba(56,189,248,0.35), transparent 70%)" },
  { id: "drawer", label: "A drawer", detail: "Put away for now", art: "radial-gradient(circle at 30% 70%, rgba(167,139,250,0.35), transparent 70%)" },
  { id: "cloud", label: "A cloud", detail: "Drifting away", art: "radial-gradient(circle at 70% 70%, rgba(226,232,240,0.35), transparent 70%)" },
] as const;

export function WorryContainerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ worry: string; container: string | null }>(def.id, { worry: "", container: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.container ? draft.container : "choose a container"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ worry: draft.worry.trim(), container: draft.container });
            }}
            disabled={!draft.worry.trim() || !draft.container}
            label="Leave it here"
          />
        </>
      }
    >
      <div className="space-y-3">
        <TextArea
          value={draft.worry}
          onChange={(worry) => setDraft((prev) => ({ ...prev, worry }))}
          minHeight={96}
          placeholder="Write the worry down. All of it."
          label="The worry"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Container">
          {CONTAINERS.map((container) => {
            const active = draft.container === container.id;
            return (
              <button
                key={container.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, container: container.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span aria-hidden className="block h-8 w-full rounded-lg" style={{ background: container.art }} />
                <span className={cn("mt-2 block text-[13px]", active ? "text-primary" : "text-foreground/90")}>{container.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{container.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

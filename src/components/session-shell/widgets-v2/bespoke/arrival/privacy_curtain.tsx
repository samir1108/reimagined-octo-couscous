import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const MODES = [
  { id: "open", label: "Open screen", detail: "As usual" },
  { id: "blur", label: "Blur text", detail: "Soft shields on" },
  { id: "dark", label: "Dim & quiet", detail: "Lower light, less motion" },
] as const;

export function PrivacyCurtainWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [mode, setMode] = useWidgetDraft<string>(def.id, "blur");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {mode}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mode });
            }}
            label="Draw the curtain"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className={cn("relative overflow-hidden rounded-3xl border border-border/30 bg-card/20 p-4 transition-all duration-500", mode === "blur" && "blur-[3px]")}>
          <p className="font-serif text-lg leading-relaxed text-foreground/90">
            Whatever is on the screen can wait. This sitting is only for you.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Privacy mode">
          {MODES.map((option) => {
            const active = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setMode(option.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-3 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35",
                )}
              >
                <span className="block text-[13px]">{option.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{option.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function PrivacyBlurWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [blur, setBlur] = useWidgetDraft<boolean>(def.id, true);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {blur ? "privacy on" : "privacy off"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ blur });
            }}
            label="Keep the setting"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-card/20 p-4">
          <div className={cn("space-y-2 transition-all duration-500", blur && "select-none blur-[6px]")}>
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">A note from your journal</p>
            <p className="font-serif text-lg leading-relaxed text-foreground/90">
              Today I noticed how often I reach for the phone before I even feel the feeling underneath.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              hapticStep();
              setBlur((value) => !value);
            }}
            aria-pressed={blur}
            className={cn(
              "relative mt-3 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
              blur
                ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                : "border-border/40 bg-card/20 text-foreground/75 hover:border-primary/40",
            )}
          >
            <span
              aria-hidden
              className={cn("h-2 w-2 rounded-full transition-all", blur ? "bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" : "bg-border/60")}
            />
            {blur ? "Blur is on" : "Blur is off"}
          </button>
        </div>
        <p className="text-center text-[11px] italic text-muted-foreground">A quick shield when someone walks by.</p>
      </div>
    </WidgetStage>
  );
}

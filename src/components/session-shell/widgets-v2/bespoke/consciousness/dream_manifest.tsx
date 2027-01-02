import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const QUALITIES = ["Freedom", "Love", "Peace", "Courage", "Clarity"] as const;

export function DreamManifestWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ dream: string; qualities: string[] }>(def.id, { dream: "", qualities: [] });

  const toggle = (quality: string) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      qualities: prev.qualities.includes(quality)
        ? prev.qualities.filter((item) => item !== quality)
        : [...prev.qualities, quality],
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.qualities.length ? draft.qualities.join(" · ") : "what are you calling in?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ dream: draft.dream.trim(), qualities: draft.qualities });
            }}
            disabled={!draft.dream.trim()}
            label="Dream it forward"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-violet-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(167,139,250,0.14),transparent_70%)] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(167,139,250,0.2),transparent_70%)] blur-2xl"
          />
          <TextArea
            value={draft.dream}
            onChange={(dream) => setDraft((prev) => ({ ...prev, dream }))}
            minHeight={112}
            placeholder="Describe it as if it is already true."
            label="Dream"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Qualities">
          {QUALITIES.map((quality) => {
            const active = draft.qualities.includes(quality);
            return (
              <button
                key={quality}
                type="button"
                onClick={() => toggle(quality)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {quality}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

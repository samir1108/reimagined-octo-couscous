import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const MIRRORS = ["A fear", "A want", "A rule", "An old hurt", "Not mine"] as const;

export function ShadowMirrorWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ judgment: string; mirror: string | null }>(def.id, { judgment: "", mirror: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.mirror ? draft.mirror : "Look gently"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ judgment: draft.judgment.trim(), mirror: draft.mirror });
            }}
            disabled={!draft.judgment.trim() || !draft.mirror}
            label="Hold the mirror"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-2xl"
          />
          <p className="relative text-center text-sm italic leading-relaxed text-foreground/80">
            What do you judge in someone else?
          </p>
          <div className="relative mt-3">
            <TextField
              value={draft.judgment}
              onChange={(judgment) => setDraft((prev) => ({ ...prev, judgment }))}
              placeholder="Name the quality you cannot stand"
              label="Judgment"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="What might it mirror">
          {MIRRORS.map((mirror) => {
            const active = draft.mirror === mirror;
            return (
              <button
                key={mirror}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, mirror }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {mirror}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

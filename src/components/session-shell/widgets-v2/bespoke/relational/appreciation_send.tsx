import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const KINDS = ["Effort", "Presence", "Kindness", "Humor"] as const;

export function AppreciationSendWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ to: string; what: string; kind: string | null }>(def.id, {
    to: "",
    what: "",
    kind: null,
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.kind ?? "say it clearly"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ to: draft.to.trim(), what: draft.what.trim(), kind: draft.kind });
            }}
            disabled={!draft.what.trim()}
            label="Send it"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-rose-200/15 bg-[linear-gradient(180deg,rgba(254,205,211,0.08),rgba(254,205,211,0.015))] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(244,114,182,0.18),transparent_70%)] blur-2xl"
          />
          <div className="relative space-y-2">
            <TextField value={draft.to} onChange={(to) => setDraft((prev) => ({ ...prev, to }))} placeholder="To…" label="To" />
            <TextArea
              value={draft.what}
              onChange={(what) => setDraft((prev) => ({ ...prev, what }))}
              minHeight={100}
              placeholder="What did they do that mattered?"
              label="Appreciation"
            />
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Kind">
          {KINDS.map((kind) => {
            const active = draft.kind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, kind }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {kind}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

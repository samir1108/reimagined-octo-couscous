import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const KINDS = ["Friend", "Partner", "Teacher", "No one today"] as const;

export function SupportPersonWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ kind: string | null; name: string }>(def.id, { kind: null, name: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.kind ?? "who holds you?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ kind: draft.kind, name: draft.name.trim() });
            }}
            disabled={!draft.kind}
            label="Hold them close"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          You do not have to reach out. Just remember who is on your side.
        </p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Support person">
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
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {kind}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.name}
          onChange={(name) => setDraft((prev) => ({ ...prev, name }))}
          placeholder="Their name, if you like (optional)"
          label="Support person name"
        />
      </div>
    </WidgetStage>
  );
}

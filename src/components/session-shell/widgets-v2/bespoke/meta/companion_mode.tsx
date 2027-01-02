import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const MODES = [
  { id: "solo", label: "Solo", detail: "Just you and the page", art: "radial-gradient(circle at 35% 30%, rgba(148,163,184,0.4), transparent 70%)" },
  { id: "silent", label: "Silent companion", detail: "Someone sits nearby", art: "radial-gradient(circle at 35% 30%, rgba(56,189,248,0.4), transparent 70%)" },
  { id: "supportive", label: "Supportive", detail: "Soft check-ins", art: "radial-gradient(circle at 35% 30%, rgba(52,211,153,0.4), transparent 70%)" },
  { id: "challenging", label: "Challenging", detail: "Keeps you honest", art: "radial-gradient(circle at 35% 30%, rgba(251,191,36,0.4), transparent 70%)" },
] as const;

export function CompanionModeWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ mode: string | null; note: string }>(def.id, { mode: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.mode ?? "who sits with you?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mode: draft.mode, note: draft.note.trim() });
            }}
            disabled={!draft.mode}
            label="Set companion mode"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Companion mode">
          {MODES.map((mode) => {
            const active = draft.mode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, mode: mode.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span aria-hidden className="mx-auto mb-2 block h-10 w-10 rounded-full" style={{ background: mode.art }} />
                <span className={cn("block text-center text-sm", active ? "text-primary" : "text-foreground/90")}>{mode.label}</span>
                <span className="mt-0.5 block text-center text-[10px] text-muted-foreground">{mode.detail}</span>
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="Anything your companion should know? (optional)"
          label="Companion note"
        />
      </div>
    </WidgetStage>
  );
}

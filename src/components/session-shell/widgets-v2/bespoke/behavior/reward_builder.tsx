import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const REWARDS = [
  { id: "rest", label: "Rest", art: "radial-gradient(circle at 35% 30%, rgba(167,139,250,0.4), transparent 70%)" },
  { id: "tea", label: "Tea", art: "radial-gradient(circle at 35% 30%, rgba(251,191,36,0.4), transparent 70%)" },
  { id: "music", label: "Music", art: "radial-gradient(circle at 35% 30%, rgba(244,114,182,0.4), transparent 70%)" },
  { id: "walk", label: "Walk", art: "radial-gradient(circle at 35% 30%, rgba(52,211,153,0.4), transparent 70%)" },
  { id: "nature", label: "Nature", art: "radial-gradient(circle at 35% 30%, rgba(125,211,252,0.4), transparent 70%)" },
  { id: "call", label: "A call", art: "radial-gradient(circle at 35% 30%, rgba(56,189,248,0.4), transparent 70%)" },
] as const;

export function RewardBuilderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ reward: string | null; note: string }>(def.id, { reward: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.reward ? draft.reward : "what follows the effort?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ reward: draft.reward, note: draft.note.trim() });
            }}
            disabled={!draft.reward}
            label="Claim the reward"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Reward">
          {REWARDS.map((item) => {
            const active = draft.reward === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, reward: item.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-2.5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_14px_32px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span aria-hidden className="mx-auto block h-8 w-8 rounded-full" style={{ background: item.art }} />
                <span className={cn("mt-1.5 block text-[12px]", active ? "text-primary" : "text-foreground/85")}>{item.label}</span>
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="Something you will actually enjoy (optional)"
          label="Reward note"
        />
      </div>
    </WidgetStage>
  );
}

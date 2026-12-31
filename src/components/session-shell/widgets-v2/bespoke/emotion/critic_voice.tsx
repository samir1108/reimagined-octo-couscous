import { TextArea } from "@/components/session-shell/kit/atoms";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const TONES = [
  { id: "harsh", label: "Harsh", detail: "Loud, shaming" },
  { id: "cold", label: "Cold", detail: "Clinical, distant" },
  { id: "pressuring", label: "Pressuring", detail: "Never enough" },
  { id: "dismissive", label: "Dismissive", detail: "You don't matter" },
] as const;

export function CriticVoiceWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ text: string; tone: string | null }>(def.id, { text: "", tone: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.tone ? draft.tone : "Name the voice"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: draft.text.trim(), tone: draft.tone });
            }}
            disabled={!draft.text.trim() || !draft.tone}
            label="Hear it clearly"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-card/20 p-3">
          <span aria-hidden className="absolute inset-y-3 left-2 w-0.5 rounded-full bg-primary/50" />
          <p className="mb-2 pl-3 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">What is it saying?</p>
          <TextArea
            value={draft.text}
            onChange={(text) => setDraft((prev) => ({ ...prev, text }))}
            minHeight={104}
            placeholder="Write it in its own words. No editing."
            label="Critic voice"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Critic tone">
          {TONES.map((tone) => {
            const active = draft.tone === tone.id;
            return (
              <button
                key={tone.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, tone: tone.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.10] shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span className={cn("block text-[13px]", active ? "text-primary" : "text-foreground/85")}>{tone.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{tone.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

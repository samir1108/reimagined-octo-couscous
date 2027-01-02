import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const TONES = [
  { id: "silent", label: "Silent", detail: "Mostly space" },
  { id: "gentle", label: "Gentle", detail: "Soft prompts" },
  { id: "direct", label: "Direct", detail: "Clear instructions" },
  { id: "playful", label: "Playful", detail: "Light curiosity" },
] as const;

export function GuidePresenceWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ tone: string | null; note: string }>(def.id, { tone: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.tone ?? "how present?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ tone: draft.tone, note: draft.note.trim() });
            }}
            disabled={!draft.tone}
            label="Set the guide"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Guide tone">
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
                  "rounded-2xl border px-3 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span className={cn("block text-sm", active ? "text-primary" : "text-foreground/90")}>{tone.label}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">{tone.detail}</span>
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="Anything the guide should remember? (optional)"
          label="Guide note"
        />
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const RECIPIENTS = [
  { id: "self", label: "Myself" },
  { id: "other", label: "Someone else" },
] as const;

export function ForgivenessLetterWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ recipient: string | null; text: string }>(def.id, { recipient: null, text: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.recipient === "self" ? "a letter to myself" : draft.recipient ? "a letter to someone" : "choose a direction"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ recipient: draft.recipient, text: draft.text.trim() });
            }}
            disabled={!draft.recipient || !draft.text.trim()}
            label="Seal the letter"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex justify-center gap-2" role="group" aria-label="Recipient">
          {RECIPIENTS.map((item) => {
            const active = draft.recipient === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, recipient: item.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-rose-200/15 bg-[linear-gradient(180deg,rgba(254,205,211,0.08),rgba(254,205,211,0.015))] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,rgba(244,114,182,0.18),transparent_70%)] blur-2xl"
          />
          <TextArea
            value={draft.text}
            onChange={(text) => setDraft((prev) => ({ ...prev, text }))}
            minHeight={168}
            placeholder="Write it as if no one will read it. Say the unsaid thing."
            label="Forgiveness letter"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

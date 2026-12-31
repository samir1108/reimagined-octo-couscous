import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const RECIPIENTS = ["Someone", "Everyone", "Myself"] as const;

export function BlessingSendWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ recipient: string; phrase: string }>(def.id, { recipient: "Someone", phrase: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.recipient}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ recipient: draft.recipient, phrase: draft.phrase.trim() });
            }}
            label="Send the blessing"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] py-7">
          {[0, 1, 2].map((ring) => (
            <motion.span
              key={ring}
              aria-hidden
              className="absolute rounded-full border border-primary/20"
              style={{ width: 80 + ring * 44, height: 80 + ring * 44 }}
              animate={reduceMotion ? undefined : { scale: [0.9, 1.12, 0.9], opacity: [0.15, 0.5, 0.15] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: ring * 0.6 }}
            />
          ))}
          <span className="relative grid h-14 w-14 place-items-center rounded-full bg-primary/15">
            <span className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.9)]" />
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Recipient">
          {RECIPIENTS.map((recipient) => {
            const active = draft.recipient === recipient;
            return (
              <button
                key={recipient}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, recipient }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {recipient}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.phrase}
          onChange={(phrase) => setDraft((prev) => ({ ...prev, phrase }))}
          placeholder="May they be safe and at ease…"
          label="Blessing phrase"
        />
      </div>
    </WidgetStage>
  );
}

import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const TIMES = ["Now", "This week", "Weekend"] as const;

export function CoSessionInviteWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ when: string; note: string }>(def.id, { when: "This week", note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.when}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ when: draft.when, note: draft.note.trim() });
            }}
            label="Send the invite"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-36 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_50%,hsl(var(--primary)/0.14),transparent_70%)]">
          <div className="flex items-center gap-3" aria-hidden>
            <motion.span
              className="h-10 w-10 rounded-full border border-sky-200/40 bg-[radial-gradient(circle_at_35%_30%,rgba(125,211,252,0.45),transparent_70%)]"
              animate={reduceMotion ? undefined : { x: [-6, 0, -6] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              className="h-10 w-10 rounded-full border border-rose-200/40 bg-[radial-gradient(circle_at_35%_30%,rgba(244,114,182,0.45),transparent_70%)]"
              animate={reduceMotion ? undefined : { x: [6, 0, 6] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="When">
          {TIMES.map((time) => {
            const active = draft.when === time;
            return (
              <button
                key={time}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, when: time }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {time}
              </button>
            );
          })}
        </div>
        <TextArea
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          minHeight={72}
          placeholder="Want to sit together?"
          label="Invite message"
        />
      </div>
    </WidgetStage>
  );
}

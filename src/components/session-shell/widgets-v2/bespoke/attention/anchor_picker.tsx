import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const ANCHORS = [
  { id: "breath", label: "Breath", detail: "The rise and fall", art: "radial-gradient(circle at 35% 30%, rgba(56,189,248,0.42), transparent 70%)" },
  { id: "sound", label: "Sound", detail: "The nearest tone", art: "radial-gradient(circle at 35% 30%, rgba(167,139,250,0.42), transparent 70%)" },
  { id: "body", label: "Body", detail: "The weight of sitting", art: "radial-gradient(circle at 35% 30%, rgba(45,212,191,0.42), transparent 70%)" },
  { id: "hands", label: "Hands", detail: "The meeting palms", art: "radial-gradient(circle at 35% 30%, rgba(251,191,36,0.42), transparent 70%)" },
] as const;

export function AnchorPickerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [anchor, setAnchor] = useWidgetDraft<string | null>(def.id, null);
  const [hover, setHover] = useState<string | null>(null);
  const chosen = ANCHORS.find((item) => item.id === anchor) ?? null;
  const activeId = anchor ?? hover;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen ? chosen.label : "Pick one"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ anchor });
            }}
            disabled={!anchor}
            label="Carry this anchor"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] py-6">
          <motion.div
            aria-hidden
            className="relative grid h-36 w-36 place-items-center rounded-full border border-primary/25 bg-background/30"
            animate={
              reduceMotion
                ? undefined
                : { scale: activeId ? [1, 1.06, 1] : 1, opacity: [0.85, 1, 0.85] }
            }
            transition={{ duration: 5, repeat: activeId ? Infinity : 0, ease: "easeInOut" }}
          >
            <span
              className="absolute inset-3 rounded-full transition-all duration-500"
              style={{
                background: activeId ? (ANCHORS.find((item) => item.id === activeId)?.art ?? "transparent") : "transparent",
                filter: "blur(6px)",
              }}
            />
            <span className="relative h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
          </motion.div>
          <p className="mt-3 text-center font-display text-lg text-foreground/95">
            {chosen ? chosen.label : "Where will attention rest?"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Anchor">
          {ANCHORS.map((item) => {
            const active = anchor === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setAnchor(item.id);
                }}
                onMouseEnter={() => setHover(item.id)}
                onMouseLeave={() => setHover((value) => (value === item.id ? null : value))}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span aria-hidden className="block h-10 w-full rounded-xl" style={{ background: item.art }} />
                <span className="mt-2 block text-sm text-foreground/90">{item.label}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

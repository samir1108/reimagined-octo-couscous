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
  { id: "feet", label: "Feet", detail: "Soles on the floor", art: "radial-gradient(circle at 50% 80%, rgba(56,189,248,0.4), transparent 70%)" },
  { id: "seat", label: "Seat", detail: "Weight on the chair", art: "radial-gradient(circle at 50% 65%, rgba(45,212,191,0.4), transparent 70%)" },
  { id: "hands", label: "Hands", detail: "Palms meeting", art: "radial-gradient(circle at 50% 45%, rgba(251,191,36,0.4), transparent 70%)" },
  { id: "chest", label: "Chest", detail: "The rise and fall", art: "radial-gradient(circle at 50% 30%, rgba(244,114,182,0.4), transparent 70%)" },
] as const;

export function BodyAnchorWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [anchor, setAnchor] = useWidgetDraft<string | null>(def.id, null);
  const chosen = ANCHORS.find((item) => item.id === anchor) ?? null;
  const top = anchor === "chest" ? "30%" : anchor === "hands" ? "45%" : anchor === "seat" ? "65%" : "80%";

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen ? chosen.label : "Pick a place"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ anchor });
            }}
            disabled={!anchor}
            label="Rest here"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-48 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-card/20">
          <div
            aria-hidden
            className="absolute inset-0 transition-all duration-500"
            style={{ background: chosen?.art ?? "radial-gradient(circle at 50% 50%, hsl(var(--primary)/0.12), transparent 70%)" }}
          />
          <motion.span
            aria-hidden
            className="absolute h-4 w-4 rounded-full bg-primary/80 shadow-[0_0_24px_hsl(var(--primary)/0.9)]"
            style={{ top }}
            animate={reduceMotion ? undefined : { scale: [1, 1.45, 1], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="relative mt-24 text-[10px] uppercase tracking-[0.24em] text-foreground/60">
            {chosen ? chosen.detail : "Where is sensation clearest?"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Body anchor">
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
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.10] shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span className={cn("block text-sm", active ? "text-primary" : "text-foreground/85")}>{item.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

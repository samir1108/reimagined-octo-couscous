import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow } from "../../primitives";

export function EmotionCheck({
  def,
  emit,
  title,
  detail,
  low,
  high,
  extra,
}: WidgetProps & { title: string; detail: string; low: string; high: string; extra?: Record<string, unknown> }) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useWidgetDraft<number | null>(`${def.id}:value`, null);
  const [note, setNote] = useWidgetDraft<string>(`${def.id}:note`, "");
  const intensity = value ?? 5;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {value === null ? `${low} → ${high}` : `${value} / 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(`${def.id}:value`);
              clearWidgetDraft(`${def.id}:note`);
              session.complete({ intensity: value, note: note.trim(), ...extra });
            }}
            disabled={value === null}
            label="Hold it gently"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] py-5">
          <motion.div
            aria-hidden
            className="relative grid h-24 w-24 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.38),transparent_72%)]"
            animate={
              reduceMotion
                ? { scale: 0.85 + (intensity / 10) * 0.35 }
                : { scale: [0.85 + (intensity / 10) * 0.3, 0.9 + (intensity / 10) * 0.35, 0.85 + (intensity / 10) * 0.3] }
            }
            transition={{ duration: 5 - intensity * 0.25, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
          </motion.div>
          <div className="mt-3 text-center">
            <p className="font-display text-lg tracking-tight text-foreground">{title}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{detail}</p>
          </div>
        </div>
        <ScaleRow value={value} onChange={setValue} low={low} high={high} />
        <TextField
          value={note}
          onChange={setNote}
          placeholder="Where do you feel it? (optional)"
          label="Emotion note"
        />
      </div>
    </WidgetStage>
  );
}

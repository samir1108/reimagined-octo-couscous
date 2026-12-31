import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

/** Shared bespoke inquiry stage used by the numbered inquiry variants. */
export function InquiryPrompt({
  def,
  emit,
  title,
  detail,
  extra,
}: WidgetProps & { title: string; detail: string; extra?: Record<string, unknown> }) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(`${def.id}:text`, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {title}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(`${def.id}:text`);
              session.complete({ text: text.trim(), ...extra });
            }}
            disabled={!text.trim()}
            label="Keep the inquiry"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
          />
          <p className="relative text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">{title}</p>
          <p className="relative mt-1.5 font-display text-lg leading-relaxed text-foreground/95">{detail}</p>
        </div>
        <TextArea
          value={text}
          onChange={setText}
          minHeight={128}
          placeholder="Answer honestly, then look again."
          label={`${title} response`}
        />
      </div>
    </WidgetStage>
  );
}

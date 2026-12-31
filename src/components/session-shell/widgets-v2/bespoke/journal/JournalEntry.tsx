import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

/** Shared bespoke journal page used by the numbered journal variants. */
export function JournalEntry({
  def,
  emit,
  title,
  detail,
  extra,
}: WidgetProps & { title: string; detail: string; extra?: Record<string, unknown> }) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(`${def.id}:text`, "");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {words} {words === 1 ? "word" : "words"} · saved automatically
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(`${def.id}:text`);
              session.complete({ text: text.trim(), words, ...extra });
            }}
            disabled={!text.trim()}
            label="Keep the page"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="text-center">
          <p className="font-serif text-xl tracking-tight text-foreground/95">{title}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">{detail}</p>
        </div>
        <div
          className="relative overflow-hidden rounded-3xl border border-amber-200/15 bg-[linear-gradient(180deg,rgba(251,191,36,0.07),rgba(251,191,36,0.015))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(251,191,36,0.55)]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(180deg, transparent 0 30px, rgba(255,255,255,0.045) 30px 31px), linear-gradient(180deg, rgba(251,191,36,0.07), rgba(251,191,36,0.015))",
          }}
        >
          <TextArea value={text} onChange={setText} minHeight={150} placeholder="Start anywhere." label={`${title} entry`} />
        </div>
      </div>
    </WidgetStage>
  );
}

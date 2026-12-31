import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { WaveformMeter, useRecordedVoice } from "../../primitives";

export function AudioDiaryWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const { recording, seconds, error, start, stop } = useRecordedVoice();
  const [text, setText] = useWidgetDraft<string>(`${def.id}:text`, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {recording ? "recording" : seconds ? `${seconds}s kept` : "voice diary"}
          </span>
          <PrimarySeal
            onClick={() => {
              if (recording) stop();
              hapticSeal();
              clearWidgetDraft(`${def.id}:text`);
              session.complete({ seconds, text });
            }}
            disabled={!text.trim() && seconds === 0}
            label="Keep the diary"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex flex-col items-center gap-3 overflow-hidden rounded-[32px] border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)] px-4 py-6">
          <WaveformMeter active={recording} bars={32} />
          <Button variant="ghost" onClick={() => (recording ? stop() : void start())} className="rounded-full">
            {recording ? "Stop recording" : "Start recording"}
          </Button>
          <span className="text-[11px] tabular-nums text-muted-foreground">{seconds ? `${seconds}s` : "tap to speak"}</span>
        </div>
        {error ? <p className="text-[11px] text-muted-foreground">{error}</p> : null}
        <TextArea value={text} onChange={setText} minHeight={80} placeholder="Or type what you would have said." label="Diary text" />
      </div>
    </WidgetStage>
  );
}

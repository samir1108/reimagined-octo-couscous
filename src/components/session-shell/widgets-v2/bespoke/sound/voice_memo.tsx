import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { WaveformMeter, useRecordedVoice } from "../../primitives";

export function VoiceMemoWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const { recording, seconds, error, start, stop } = useRecordedVoice();
  const [note, setNote] = useWidgetDraft<string>(`${def.id}:note`, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {recording ? "recording" : seconds ? `${seconds}s` : "quick memo"}
          </span>
          <PrimarySeal
            onClick={() => {
              if (recording) stop();
              hapticSeal();
              clearWidgetDraft(`${def.id}:note`);
              session.complete({ seconds, note: note.trim() });
            }}
            disabled={!note.trim() && seconds === 0}
            label="Keep the memo"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex items-center gap-3 overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-4">
          <Button variant="ghost" onClick={() => (recording ? stop() : void start())} className="rounded-full">
            {recording ? "Stop recording" : "Record memo"}
          </Button>
          <WaveformMeter active={recording} bars={18} />
          <span className="text-[11px] tabular-nums text-muted-foreground">{seconds ? `${seconds}s` : "—"}</span>
        </div>
        {error ? <p className="text-[11px] text-muted-foreground">{error}</p> : null}
        <TextArea value={note} onChange={setNote} minHeight={72} placeholder="Or write the memo instead." label="Memo note" />
      </div>
    </WidgetStage>
  );
}

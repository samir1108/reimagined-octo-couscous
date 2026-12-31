import { TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";
import { BodyMapSVG } from "../../primitives";

const REGIONS = ["crown", "eyes", "jaw", "throat", "chest", "belly", "hands", "legs", "feet"] as const;

export function BodyScanWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ index: number; notes: Record<string, string> }>(def.id, {
    index: 0,
    notes: {},
  });
  const index = Math.max(0, Math.min(REGIONS.length - 1, draft.index));
  const region = REGIONS[index];
  const last = index === REGIONS.length - 1;

  const setIndex = (next: number) => setDraft((prev) => ({ ...prev, index: Math.max(0, Math.min(REGIONS.length - 1, next)) }));
  const setNote = (value: string) => setDraft((prev) => ({ ...prev, notes: { ...prev.notes, [region]: value } }));

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={index}
        total={REGIONS.length}
        label={`Region ${index + 1} of ${REGIONS.length} · ${region}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(index - 1);
          },
          disabled: index === 0,
        }}
        next={{
          label: last ? "Finish scan" : "Next region",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ notes: draft.notes });
            } else {
              hapticStep();
              setIndex(index + 1);
            }
          },
        }}
      >
        <div className="space-y-3">
          <BodyMapSVG regions={[...REGIONS]} value={region} onChange={(next) => setIndex(REGIONS.indexOf(next as (typeof REGIONS)[number]))} compact />
          <TextArea
            value={draft.notes[region] ?? ""}
            onChange={setNote}
            placeholder="Warm, tight, tingling, quiet, or nothing — all valid."
            minHeight={72}
            label={`Sensation in ${region}`}
          />
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

import { TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";
import { BodyMapSVG, ScaleRow } from "../../primitives";

const REGIONS = ["crown", "eyes", "jaw", "throat", "chest", "belly", "hands", "legs", "feet"] as const;

export function RegionZoomWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ step: number; region: string | null; intensity: number | null; note: string }>(def.id, {
    step: 0,
    region: null,
    intensity: null,
    note: "",
  });

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={draft.step}
        total={2}
        label={draft.step === 0 ? "Choose a region" : `Zoom into ${draft.region ?? "the body"}`}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
          },
          disabled: draft.step === 0,
        }}
        next={{
          label: draft.step === 0 ? "Zoom in" : "Record it",
          disabled: draft.step === 0 ? !draft.region : false,
          onClick: () => {
            if (draft.step === 0) {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: 1 }));
            } else {
              clearWidgetDraft(def.id);
              session.complete({ region: draft.region, intensity: draft.intensity, note: draft.note.trim() });
            }
          },
        }}
      >
        {draft.step === 0 ? (
          <BodyMapSVG regions={[...REGIONS]} value={draft.region} onChange={(region) => setDraft((prev) => ({ ...prev, region }))} compact />
        ) : (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted-foreground">Stay with {draft.region}. Let the sensation be exactly what it is.</p>
            <ScaleRow value={draft.intensity} onChange={(intensity) => setDraft((prev) => ({ ...prev, intensity }))} low="quiet" high="loud" />
            <TextArea
              value={draft.note}
              onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
              minHeight={84}
              placeholder="Warm, sharp, pulsing, still…"
              label="Sensation note"
            />
          </div>
        )}
      </WidgetStep>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { BodyMapSVG } from "../../primitives";

const REGIONS = ["crown", "eyes", "jaw", "throat", "chest", "belly", "hands", "legs", "feet"] as const;

export function BreathBodyMapWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [region, setRegion] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {region ? `breath in ${region}` : "where does breath land?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ region });
            }}
            disabled={!region}
            label="Follow the breath"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Take one breath and notice where you feel it most.
        </p>
        <BodyMapSVG
          regions={[...REGIONS]}
          value={region}
          onChange={(next) => {
            hapticStep();
            setRegion(next);
          }}
          compact
        />
      </div>
    </WidgetStage>
  );
}

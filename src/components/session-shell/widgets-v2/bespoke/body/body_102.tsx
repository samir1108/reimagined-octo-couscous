import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyTensionWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Tension" detail="Find where you hold." presets={[2, 3, 5]} extra={{ practice: "tension" }} />
  );
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function WeightWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="wave" title="Weight" detail="Let the floor carry you." presets={[2, 3, 5]} extra={{ practice: "weight" }} />;
}

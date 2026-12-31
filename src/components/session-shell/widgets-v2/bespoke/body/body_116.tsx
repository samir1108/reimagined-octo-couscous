import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function PhysicalWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="walk" title="Physical" detail="Move, then feel the after." presets={[2, 3, 5]} extra={{ practice: "physical" }} />;
}

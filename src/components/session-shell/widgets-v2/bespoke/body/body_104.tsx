import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyStretchWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sway" title="Stretch" detail="Move gently at the edge." presets={[2, 3, 5]} extra={{ practice: "stretch" }} />
  );
}

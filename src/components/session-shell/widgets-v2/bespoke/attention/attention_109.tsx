import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionConcentrationWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Concentration" detail="One point, held lightly." presets={[5, 10, 15]} extra={{ practice: "concentration" }} />
  );
}

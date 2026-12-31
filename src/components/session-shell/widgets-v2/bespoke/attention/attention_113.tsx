import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionChoicelessWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Choiceless" detail="Let attention choose." presets={[5, 10, 15]} extra={{ practice: "choiceless" }} />
  );
}

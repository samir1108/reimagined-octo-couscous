import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionClarityWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="wave" title="Clarity" detail="See without naming." presets={[5, 10]} extra={{ practice: "clarity" }} />
  );
}

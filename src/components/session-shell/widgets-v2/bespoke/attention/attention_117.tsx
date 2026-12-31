import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionAwakeWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Awake" detail="Eyes open inside." presets={[3, 5, 10]} extra={{ practice: "awake" }} />
  );
}

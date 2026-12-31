import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionFocusWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Focus" detail="One object, gently." presets={[5, 10, 15]} extra={{ practice: "focus" }} />
  );
}

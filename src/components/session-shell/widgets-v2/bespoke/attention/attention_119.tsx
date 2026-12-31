import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionSharpWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Sharp" detail="Precise, not tense." presets={[5, 10]} extra={{ practice: "sharp" }} />
  );
}

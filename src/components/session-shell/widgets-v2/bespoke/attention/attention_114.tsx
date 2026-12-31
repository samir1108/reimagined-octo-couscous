import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionBareAttentionWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="wave" title="Bare Attention" detail="Before the story." presets={[3, 5, 10]} extra={{ practice: "bare_attention" }} />
  );
}

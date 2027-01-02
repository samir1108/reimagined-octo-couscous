import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function AttentionSeamWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="Attention Seam"
      detail="Notice the gap between thoughts."
      presets={[1, 2, 3]}
      extra={{ practice: "attention_seam" }}
    />
  );
}

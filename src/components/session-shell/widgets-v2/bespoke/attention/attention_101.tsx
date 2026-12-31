import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionAnchorWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Anchor" detail="Return to one place." presets={[3, 5, 10]} extra={{ practice: "anchor" }} />
  );
}

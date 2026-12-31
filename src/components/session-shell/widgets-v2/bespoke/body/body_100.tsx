import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyScanTwoWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Body Scan" detail="Sweep attention head to toe." presets={[3, 5, 10]} extra={{ practice: "body_scan" }} />
  );
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function TaiChiWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sway"
      title="Tai Chi"
      detail="Slow weight shifts, no rush."
      presets={[3, 5, 10]}
      extra={{ practice: "tai_chi" }}
    />
  );
}

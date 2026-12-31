import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyReleaseWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sway" title="Release" detail="Let the held place soften." presets={[2, 3, 5]} extra={{ practice: "release" }} />
  );
}

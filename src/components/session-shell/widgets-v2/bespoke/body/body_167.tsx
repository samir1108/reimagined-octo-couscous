import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body167Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sway" title="Root 4" detail="Slow and steady." presets={[2, 3, 5]} extra={{ practice: "body_167" }} />;
}
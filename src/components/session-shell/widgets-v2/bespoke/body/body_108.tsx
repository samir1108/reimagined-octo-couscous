import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyCoreWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Core" detail="Steady center, soft edges." presets={[2, 3, 5]} extra={{ practice: "core" }} />;
}

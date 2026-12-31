import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function FeltSenseWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sky" title="Felt Sense" detail="The body's quiet answer." presets={[2, 3, 5]} extra={{ practice: "felt_sense" }} />;
}

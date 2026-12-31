import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function UrgeSurfWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="wave"
      title="Urge Surf"
      detail="Ride the wave, don't obey it."
      presets={[3, 5, 10]}
      note="An urge rises, peaks, and passes. You do not have to act on it."
      extra={{ practice: "urge_surf" }}
    />
  );
}

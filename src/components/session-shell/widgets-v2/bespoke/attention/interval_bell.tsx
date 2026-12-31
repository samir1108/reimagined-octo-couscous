import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function IntervalBellWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="ring"
      title="Interval Bell"
      detail="A soft bell every minute."
      presets={[5, 10, 20]}
      bellEvery={60}
      extra={{ practice: "interval_bell" }}
    />
  );
}

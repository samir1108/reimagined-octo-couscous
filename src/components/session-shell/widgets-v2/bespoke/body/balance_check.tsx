import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BalanceCheckWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="gaze"
      title="Balance"
      detail="Fix your gaze. Shift weight slowly."
      presets={[1, 2, 3]}
      note="Use a wall or chair nearby. Stop if you feel unsteady."
      extra={{ practice: "balance_check" }}
    />
  );
}
